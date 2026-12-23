import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { galleryApi } from '../api/content.js';
import Spinner from '../components/ui/Spinner.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Alert from '../components/ui/Alert.jsx';
import Card from '../components/ui/Card.jsx';

/**
 * /gallery — photo albums with a lightbox for photos.
 */
export default function Gallery() {
  const [selected, setSelected] = useState(null);

  const albums = useQuery({ queryKey: ['albums'], queryFn: () => galleryApi.list() });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="mb-6 text-3xl font-bold text-slate-900 dark:text-white">Gallery</h1>

      {albums.isLoading && <Spinner fullPage label="Loading albums..." />}
      {albums.isError && <Alert type="error">Failed to load gallery.</Alert>}
      {albums.data?.length === 0 && <EmptyState title="No albums yet" />}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {albums.data?.map((album) => (
          <AlbumCard key={album._id} album={album} onOpen={() => setSelected(album)} />
        ))}
      </div>

      {selected && <Lightbox album={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function AlbumCard({ album, onOpen }) {
  return (
    <Card hover className="cursor-pointer overflow-hidden" onClick={onOpen}>
      {album.cover?.url ? (
        <img src={album.cover.url} alt={album.title} className="h-44 w-full object-cover" loading="lazy" />
      ) : (
        <div className="flex h-44 w-full items-center justify-center bg-slate-200 text-slate-400 dark:bg-slate-800">
          📷
        </div>
      )}
      <div className="p-4">
        <h3 className="font-semibold text-slate-900 dark:text-white">{album.title}</h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{album.photoCount} photos</p>
      </div>
    </Card>
  );
}

function Lightbox({ album, onClose }) {
  const { data } = useQuery({
    queryKey: ['album', album._id],
    queryFn: () => galleryApi.get(album._id),
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-6 dark:bg-slate-900" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">{album.title}</h2>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">✕</button>
        </div>
        {data?.photos?.length ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {data.photos.map((p) => (
              <figure key={p._id}>
                <img src={p.url} alt={p.caption || ''} className="w-full rounded-lg object-cover" loading="lazy" />
                {p.caption && <figcaption className="mt-1 text-sm text-slate-500">{p.caption}</figcaption>}
              </figure>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No photos in this album.</p>
        )}
      </div>
    </div>
  );
}
