import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import PageShell from '../../components/layout/PageShell';
import { useGetMyProfileQuery, useUpdateMyProfileMutation, useGetProfileByUserQuery } from '../../services/api';
import { useSnackbar } from '../../hooks/useSnackbar';

const ProfilePage = () => {
  const { id } = useParams();
  const authUser = useSelector((state) => state.auth.user);
  const isOwnProfile = id === 'me' || id === authUser?.id;
  const snackbar = useSnackbar();
  const { data, isLoading, isError, refetch } = useGetMyProfileQuery(undefined, { skip: !isOwnProfile });
  const {
    data: otherData, isLoading: otherLoading, isError: otherError,
  } = useGetProfileByUserQuery(id, { skip: isOwnProfile || !id });
  const [updateProfile, { isLoading: saving }] = useUpdateMyProfileMutation();
  const [form, setForm] = useState({
    department: '', course: '', year: '', company: '', designation: '', location: '', skills: '', mentorshipAvailable: false,
  });

  const profile = data?.data?.profile;
  const otherProfile = otherData?.data?.profile;

  useEffect(() => {
    if (!profile) return;
    setForm({
      department: profile.department || '',
      course: profile.course || '',
      year: profile.year || '',
      company: profile.company || '',
      designation: profile.designation || '',
      location: profile.location || '',
      skills: (profile.skills || []).join(', '),
      mentorshipAvailable: profile.mentorshipAvailable || false,
    });
  }, [profile]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await updateProfile({
        ...form,
        skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
      }).unwrap();
      snackbar.success('Profile updated.');
      refetch();
    } catch (err) {
      snackbar.error(err?.data?.message || 'Failed to update profile.');
    }
  };

  return (
    <PageShell
      title={isOwnProfile ? 'My Profile' : 'User Profile'}
      subtitle={isOwnProfile ? 'Manage your professional campus profile.' : `Viewing profile for user ${id}`}
    >
      {isOwnProfile && isLoading && <p className="text-sm text-slate-500">Loading profile...</p>}
      {isOwnProfile && isError && <p className="text-sm text-red-500">Could not load your profile. Please try again later.</p>}

      {isOwnProfile && (
        <form onSubmit={handleSave} className="grid gap-4 rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-[0_2px_8px_rgba(0,0,0,0.12)] lg:grid-cols-2">
          {[
            ['department', 'Department'], ['course', 'Course'], ['year', 'Year'],
            ['company', 'Company'], ['designation', 'Designation'], ['location', 'Location'],
          ].map(([key, label]) => (
            <label key={key} className="block text-sm">
              <span className="font-medium text-[var(--label)]">{label}</span>
              <input
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-[var(--text)] outline-none focus:border-indigo-500"
              />
            </label>
          ))}
          <label className="block text-sm lg:col-span-2">
            <span className="font-medium text-[var(--label)]">Skills (comma separated)</span>
            <input
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-[var(--text)] outline-none focus:border-indigo-500"
            />
          </label>
          {authUser?.role === 'alumni' && (
            <label className="flex items-center gap-2 text-sm lg:col-span-2">
              <input
                type="checkbox"
                checked={form.mentorshipAvailable}
                onChange={(e) => setForm({ ...form, mentorshipAvailable: e.target.checked })}
              />
              Available for mentorship
            </label>
          )}
          <button type="submit" disabled={saving} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 lg:col-span-2">
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      )}

      {!isOwnProfile && (
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
          {otherLoading && <p className="text-sm text-slate-500">Loading profile...</p>}
          {otherError && <p className="text-sm text-red-500">This profile could not be found.</p>}
          {otherProfile && (
            <div className="space-y-2">
              <h2 className="text-lg font-semibold text-[var(--heading)]">{otherProfile.user?.name}</h2>
              <p className="text-sm text-[var(--muted)]">{otherProfile.user?.role} · {otherProfile.user?.email}</p>
              {otherProfile.company && <p className="text-sm text-[var(--text)]">{otherProfile.designation} at {otherProfile.company}</p>}
              {otherProfile.department && <p className="text-sm text-[var(--text)]">{otherProfile.department} {otherProfile.course && `· ${otherProfile.course}`}</p>}
              {otherProfile.location && <p className="text-sm text-[var(--text)]">{otherProfile.location}</p>}
              {otherProfile.skills?.length > 0 && (
                <p className="text-sm text-[var(--text)]">Skills: {otherProfile.skills.join(', ')}</p>
              )}
            </div>
          )}
        </div>
      )}
    </PageShell>
  );
};

export default ProfilePage;
