import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, XCircle } from 'lucide-react';
import { certificatesApi } from '../api/phase4.js';
import Spinner from '../components/ui/Spinner.jsx';
import Card from '../components/ui/Card.jsx';

/**
 * /verify/:certId — public certificate verification page. Shows name, event,
 * date and valid/revoked status.
 */
export default function VerifyCertificate() {
  const { certId } = useParams();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['certificate', certId],
    queryFn: () => certificatesApi.verify(certId),
    retry: false,
  });

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 py-16">
      <Card className="w-full p-8 text-center">
        {isLoading && <Spinner label="Verifying certificate..." />}

        {isError && (
          <>
            <XCircle className="mx-auto h-12 w-12 text-red-500" />
            <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Certificate not found</h1>
            <p className="mt-2 text-sm text-slate-500">The certificate ID is invalid or does not exist.</p>
            <Link to="/" className="btn-secondary mt-6">Back to home</Link>
          </>
        )}

        {data && (
          <>
            {data.status === 'valid' ? (
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
            ) : (
              <XCircle className="mx-auto h-12 w-12 text-red-500" />
            )}
            <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
              {data.status === 'valid' ? 'Valid Certificate' : 'Revoked Certificate'}
            </h1>
            <div className="mt-6 space-y-3 text-left text-sm">
              <div>
                <p className="text-slate-500">Awarded to</p>
                <p className="text-lg font-semibold text-slate-900 dark:text-white">{data.name}</p>
              </div>
              <div>
                <p className="text-slate-500">For</p>
                <p className="font-medium text-slate-800 dark:text-slate-200">{data.event || data.title}</p>
              </div>
              <div>
                <p className="text-slate-500">Certificate ID</p>
                <p className="font-mono font-medium">{data.certId}</p>
              </div>
              <div>
                <p className="text-slate-500">Issued</p>
                <p className="font-medium">{new Date(data.issuedAt).toLocaleDateString()}</p>
              </div>
            </div>
            <span className={`mt-6 inline-block rounded-full px-4 py-1 text-sm font-bold ${
              data.status === 'valid' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300' : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
            }`}>
              {data.status.toUpperCase()}
            </span>
          </>
        )}
      </Card>
    </div>
  );
}
