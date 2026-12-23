import { useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, ImagePlus, Trash2, X } from 'lucide-react';
import { galleryApi } from '../api/content.js';
import { useToast } from '../context/ToastContext.jsx';
import { errorMessage } from '../api/client.js';
import Spinner from '../components/ui/Spinner.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';

export default function AdminGallery() {
  const { push } = useToast();
  const qc = useQueryClient();
  const [showAlbumForm, setShowAlbumForm] = useState(false);
  const [albumForm, setAlbumForm] = useState({ title: '', description: '' });
  const [addingTo, setAddingTo] = useState(null); // album being added photos to
  const [photoUrls, setPhotoUrls] = useState('');
  const fileRef = useRef();

  const { data: albums, isLoading } = useQuery({ queryKey: ['admin-albums'], queryFn: () => galleryApi.list({ limit: 100 }) });

  const createAlbum = useMutation({
    mutationFn: (body) => galleryApi.createAlbum(body),
    onSuccess: () => {
      push({ type: 'success', message: 'Album created' });
      qc.invalidateQueries(['admin-albums']);
      qc.invalidateQueries(['albums']);
      setAlbumForm({ title: '', description: '' });
      setShowAlbumForm(false);
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  const addPhotos = useMutation({
    mutationFn: ({ id, photos }) => galleryApi.addPhotos(id, photos),
    onSuccess: () => {
      push({ type: 'success', message: 'Photos added' });
      qc.invalidateQueries(['admin-albums']);
      qc.invalidateQueries(['album', addingTo]);
      setPhotoUrls('');
      setAddingTo(null);
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !addingTo) return;
    const readers = files.map((file) => new Promise((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve({ url: r.result, caption: file.name });
      r.readAsDataURL(file);
    }));
    Promise.all(readers).then((photos) => addPhotos.mutate({ id: addingTo, photos }));
    e.target.value = '';
  };

  const handleAddUrls = () => {
    if (!photoUrls.trim() || !addingTo) return;
    const photos = photoUrls.split('\n').map((u) => u.trim()).filter(Boolean).map((url) => ({ url }));
    addPhotos.mutate({ id: addingTo, photos });
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Gallery</h1>
        <Button onClick={() => setShowAlbumForm((s) => !s)}>
          <Plus className="h-4 w-4" /> New album
        </Button>
      </div>

      {showAlbumForm && (
        <Card className="mb-6 p-6">
          <h2 className="mb-4 font-semibold">Create album</h2>
          <div className="space-y-4">
            <Input label="Title *" value={albumForm.title} onChange={(e) => setAlbumForm({ ...albumForm, title: e.target.value })} placeholder="e.g. Hackathon 2026" />
            <Input label="Description" value={albumForm.description} onChange={(e) => setAlbumForm({ ...albumForm, description: e.target.value })} placeholder="Event highlights..." />
            <div className="flex gap-2">
              <Button onClick={() => createAlbum.mutate(albumForm)} loading={createAlbum.isPending} disabled={!albumForm.title.trim()}>Create</Button>
              <Button variant="ghost" onClick={() => setShowAlbumForm(false)}>Cancel</Button>
            </div>
          </div>
        </Card>
      )}

      {isLoading && <Spinner label="Loading..." />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {albums?.map((a) => (
          <Card key={a._id} className="p-4">
            <p className="font-medium text-slate-900 dark:text-white">{a.title}</p>
            <p className="text-xs text-slate-500">{a.photoCount || 0} photos</p>
            <div className="mt-3 flex gap-2">
              <Button variant="secondary" onClick={() => setAddingTo(a._id)}>
                <ImagePlus className="h-4 w-4" /> Add photos
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Add photos modal */}
      {addingTo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setAddingTo(null)}>
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-elevated dark:bg-slate-900" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Add photos</h2>
              <button onClick={() => setAddingTo(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="h-5 w-5" />
              </button>
            </div>

            <label className="btn-secondary mb-4 w-full cursor-pointer">
              <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFileUpload} />
              <ImagePlus className="h-4 w-4" /> Upload images (multiple)
            </label>

            <div className="mb-2 text-sm font-medium text-slate-500">…or paste image URLs (one per line)</div>
            <textarea value={photoUrls} onChange={(e) => setPhotoUrls(e.target.value)} rows={4} className="input" placeholder="https://...&#10;https://..." />
            <Button onClick={handleAddUrls} loading={addPhotos.isPending} className="mt-3 w-full">Add from URLs</Button>
          </div>
        </div>
      )}
    </div>
  );
}
