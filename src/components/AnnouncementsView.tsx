import React, { useState } from 'react';
import {
  Bell,
  Plus,
  Pin,
  Calendar,
  User,
  Trash2,
  X,
  Filter,
  Megaphone
} from 'lucide-react';
import { Announcement, UserRole } from '../types';

interface AnnouncementsViewProps {
  announcements: Announcement[];
  userRole: UserRole;
  onAddAnnouncement: (announcement: Partial<Announcement>) => void;
  onDeleteAnnouncement: (id: string) => void;
}

export const AnnouncementsView: React.FC<AnnouncementsViewProps> = ({
  announcements,
  userRole,
  onAddAnnouncement,
  onDeleteAnnouncement
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form State
  const [form, setForm] = useState({
    title: '',
    content: '',
    category: 'Academic' as Announcement['category'],
    author: userRole === 'Admin' ? 'Academic Registrar' : 'Faculty Affairs',
    pinned: false
  });

  const filteredAnnouncements = announcements.filter(a =>
    selectedCategory === 'ALL' || a.category === selectedCategory
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.content) return;
    onAddAnnouncement(form);
    setIsAddModalOpen(false);
    setForm({
      title: '',
      content: '',
      category: 'Academic',
      author: 'Academic Registrar',
      pinned: false
    });
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Bell className="w-6 h-6 text-indigo-600" />
            University Notice Board & Announcements
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Broadcast official academic updates, exam alerts, and campus news ({announcements.length} notices)
          </p>
        </div>

        {userRole !== 'Student' && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Post New Notice</span>
          </button>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {['ALL', 'Academic', 'Exam', 'Event', 'Urgent'].map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              selectedCategory === cat
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {cat === 'ALL' ? 'All Notices' : cat}
          </button>
        ))}
      </div>

      {/* Notice Cards List */}
      <div className="space-y-4">
        {filteredAnnouncements.map(a => (
          <div
            key={a.id}
            className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md transition-all p-5 flex flex-col md:flex-row items-start justify-between gap-4 relative"
          >
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${
                  a.category === 'Urgent' ? 'bg-rose-100 text-rose-800 border border-rose-200' :
                  a.category === 'Exam' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                  a.category === 'Event' ? 'bg-purple-100 text-purple-800 border border-purple-200' :
                  'bg-indigo-100 text-indigo-800 border border-indigo-200'
                }`}>
                  {a.category}
                </span>

                {a.pinned && (
                  <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 text-[10px] font-bold flex items-center gap-1 border border-amber-200">
                    <Pin className="w-3 h-3 text-amber-600" /> Pinned
                  </span>
                )}
              </div>

              <h3 className="text-base font-bold text-slate-900 leading-snug">{a.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-normal">{a.content}</p>

              <div className="pt-2 flex items-center gap-4 text-[11px] text-slate-400 font-medium">
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-slate-400" /> {a.author}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" /> {a.date}
                </span>
              </div>
            </div>

            {userRole !== 'Student' && (
              <button
                onClick={() => onDeleteAnnouncement(a.id)}
                className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg shrink-0"
                title="Delete Notice"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Post Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base">Broadcast Campus Notice</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mid-Semester Exam Schedule Fall 2026"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as any })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="Academic">Academic</option>
                    <option value="Exam">Exam</option>
                    <option value="Event">Event</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>

                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.pinned}
                      onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
                      className="rounded border-slate-300 text-indigo-600"
                    />
                    <span>Pin to Top</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Notice Content *</label>
                <textarea
                  required
                  rows={4}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="Provide complete announcement details..."
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-1.5 bg-slate-100 text-slate-700 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 text-white rounded-xl font-semibold shadow-2xs"
                >
                  Post Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
