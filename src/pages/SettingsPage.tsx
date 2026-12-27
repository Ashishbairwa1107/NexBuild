import React, { useState } from 'react';
import { Save, Lock, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { Badge, Button, Card, Input, PageHeader, Select, Textarea } from '../components/ui';

export function SettingsPage() {
  const { user, setUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const toast = useToast();

  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [experienceLevel, setExperienceLevel] = useState(user?.experienceLevel || 'intermediate');
  const [stackInput, setStackInput] = useState((user?.preferredStack || []).join(', '));
  const [saving, setSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.patch('/auth/profile', {
        name,
        bio,
        experienceLevel,
        preferredStack: stackInput.split(',').map((s) => s.trim()).filter(Boolean),
        theme,
      });
      setUser(res.user);
      toast.success('Profile settings updated.');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const updatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwSaving(true);
    try {
      await api.post('/auth/change-password', { currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      toast.success('Password changed successfully.');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        title="Profile & Settings"
        subtitle="Manage your developer profile, preferred stack, theme, and account security."
        badge={<Badge tone="blue" className="capitalize">{user?.role}</Badge>}
      />

      <Card className="space-y-4">
        <h2 className="text-sm font-semibold">Profile Details</h2>
        <form onSubmit={saveProfile} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
            <Input label="Email" value={user?.email || ''} disabled />
          </div>
          <Textarea label="Bio" rows={2} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Your engineering focus..." />
          <div className="grid sm:grid-cols-2 gap-4">
            <Select label="Experience Level" value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value as any)}>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
              <option value="expert">Expert</option>
            </Select>
            <Input
              label="Preferred Stack (comma-separated)"
              value={stackInput}
              onChange={(e) => setStackInput(e.target.value)}
              placeholder="React, TypeScript, Node.js, MongoDB"
            />
          </div>
          <Button type="submit" loading={saving}><Save className="w-4 h-4" /> Save Profile</Button>
        </form>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-sm font-semibold">Appearance</h2>
        <div className="flex gap-2">
          <Button variant={theme === 'dark' ? 'primary' : 'secondary'} size="sm" onClick={() => setTheme('dark')}>
            <Moon className="w-3.5 h-3.5" /> Dark Navy
          </Button>
          <Button variant={theme === 'light' ? 'primary' : 'secondary'} size="sm" onClick={() => setTheme('light')}>
            <Sun className="w-3.5 h-3.5" /> Light Mode
          </Button>
        </div>
      </Card>

      <Card className="space-y-4">
        <h2 className="text-sm font-semibold flex items-center gap-2"><Lock className="w-4 h-4 text-brand-500" /> Change Password</h2>
        <form onSubmit={updatePassword} className="grid sm:grid-cols-2 gap-4">
          <Input label="Current Password" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
          <Input label="New Password (min 8 chars)" type="password" minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
          <div className="sm:col-span-2">
            <Button type="submit" variant="secondary" loading={pwSaving}>Update Password</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
