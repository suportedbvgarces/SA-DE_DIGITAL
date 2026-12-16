import { Link } from 'react-router-dom';
export default function PageNotFound() {
  return (<div className="min-h-screen flex flex-col items-center justify-center"><h1 className="text-4xl font-bold">404</h1><p className="text-slate-500 mt-2">Página não encontrada</p><Link to="/" className="mt-4 text-blue-600 hover:underline">Voltar ao início</Link></div>);
}
