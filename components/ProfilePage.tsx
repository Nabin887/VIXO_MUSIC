import React, { useMemo, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../hooks/usePlayer';

interface DownloadedTrack {
  id: string;
  title: string;
  artist: string;
  videoId: string;
  downloadedAt: string;
}

const DOWNLOADS_KEY = 'ruby_downloads';

const ProfilePage: React.FC = () => {
  const { user, updateUser, logout } = useAuth();
  const { recentlyPlayed, favorites } = usePlayer();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingName, setEditingName] = useState(user?.name || '');
  const [uploadError, setUploadError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');

  const downloads = useMemo<DownloadedTrack[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(DOWNLOADS_KEY) || '[]');
    } catch {
      return [];
    }
  }, []);

  const onPickAvatar = () => fileInputRef.current?.click();

  const onAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
    if (!allowedTypes.has(file.type)) {
      setUploadError('Please upload a PNG, JPG, WebP, or GIF image.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setUploadError('Image must be 2 MB or smaller.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => updateUser({ avatar: String(reader.result || '') });
    reader.readAsDataURL(file);
  };

  const onSaveName = () => {
    const clean = editingName.trim();
    if (!clean) return;
    updateUser({ name: clean });
    setSaveMessage('Profile updated.');
    window.setTimeout(() => setSaveMessage(''), 2500);
  };

  return (
    <div className="min-h-full bg-[#010403] text-white p-6 md:p-8 pb-36 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute right-[-10rem] top-[-10rem] h-80 w-80 rounded-full bg-[#0e7f3a]/10 blur-[80px] opacity-40"></div>
        <div className="absolute left-[-12rem] bottom-[-12rem] h-96 w-96 rounded-full bg-[#28e978]/10 blur-[90px] opacity-30"></div>
      </div>

      <div className="max-w-4xl mx-auto space-y-6 relative z-10">
        <div className="rounded-3xl border border-[#1f7a45]/30 bg-[#07180f] p-6 md:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
            <button onClick={onPickAvatar} className="w-24 h-24 rounded-2xl overflow-hidden border border-[#2a6b43]/60 bg-[#031008] flex items-center justify-center shrink-0 hover:border-[#28e978] transition-colors relative group">
              {user?.avatar ? (
                <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <span className="text-3xl font-black text-[#28e978]">{user?.name?.charAt(0) || 'R'}</span>
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-xs font-semibold text-white">Edit</div>
            </button>
            <div className="flex-1 min-w-0">
              <p className="text-xs uppercase tracking-[0.3em] text-[#63d18d] font-bold mb-2">VIXO Profile</p>
              <input
                value={editingName}
                onChange={(e) => setEditingName(e.target.value)}
                className="w-full max-w-md bg-[#031008] border border-[#2a6b43]/60 focus:border-[#42ff91] focus:ring-2 focus:ring-[#42ff91]/10 rounded-xl px-4 py-3 text-white text-2xl font-semibold outline-none transition-all"
              />
              <p className="text-[#91a99a] mt-2 font-medium">{user?.email}</p>
            </div>
            <button onClick={onSaveName} className="rounded-xl px-6 py-3 bg-gradient-to-r from-[#0e7f3a] via-[#1db954] to-[#28e978] text-[#02140a] font-black uppercase tracking-wider text-xs hover:brightness-110 active:scale-[0.98] transition">
              Save
            </button>
          </div>
          <input type="file" ref={fileInputRef} onChange={onAvatarChange} accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" />
          {uploadError && <p className="text-xs text-red-300 mt-3">{uploadError}</p>}
          {saveMessage && <p className="text-xs text-[#28e978] mt-3">{saveMessage}</p>}
        </div>

        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Favorites" value={favorites.length} />
          <StatCard label="Recently Played" value={recentlyPlayed.length} />
          <StatCard label="Downloads" value={downloads.length} />
        </div>

        <div className="rounded-3xl border border-[#1f7a45]/30 bg-[#07180f] p-5">
          <h3 className="text-xl font-semibold mb-4 text-[#28e978]">Saved Tracks</h3>
          {downloads.length === 0 ? (
            <p className="text-[#91a99a]">No saved tracks yet. Tap <strong>Save / Share</strong> in the player to bookmark any track.</p>
          ) : (
            <div className="space-y-2">
              {downloads.slice(0, 30).map((song) => (
                <a
                  key={song.id}
                  href={`https://www.youtube.com/watch?v=${song.videoId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-xl border border-[#1f7a45]/20 bg-[#031008] px-4 py-3 hover:bg-[#07180f] hover:border-[#28e978]/40 transition-colors"
                >
                  <p className="font-semibold truncate">{song.title}</p>
                  <p className="text-sm text-[#91a99a] truncate">{song.artist}</p>
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-center pt-4">
          <button
            onClick={logout}
            className="w-full max-w-xs h-12 rounded-xl border border-red-500/30 bg-red-950/10 text-red-400 font-semibold hover:bg-red-950/20 hover:text-white transition active:scale-[0.99] flex items-center justify-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Sign Out of VIXO
          </button>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <div className="rounded-2xl border border-[#1f7a45]/30 bg-[#07180f] p-4 text-center">
    <p className="text-2xl font-bold text-[#28e978]">{value}</p>
    <p className="text-xs uppercase tracking-widest text-[#91a99a] mt-1">{label}</p>
  </div>
);

export default ProfilePage;
