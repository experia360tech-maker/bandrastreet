import { ArrowRight, Tag } from 'lucide-react';
import { useAsync, ErrorNote } from '../../ui';
import { navigate } from '../../routes';
import { ProductGrid, ProductGridSkeleton } from '../cards';
import { saleProducts } from '../catalog';

export default function Sale() {
  const sale = useAsync((signal) => saleProducts(signal), []);
  return <main className="sale-page max-w-[1600px] mx-auto px-4 sm:px-8 py-8">
    <div className="sale-heading">
      <div><span className="sale-eyebrow"><Tag size={14} /> THE SALE EDIT</span>
        <h1 className="font-serif-ed">Good finds, better prices.</h1>
        <p>Discounted pieces selected from across the collection.</p></div>
      <button onClick={() => navigate('/shop')}>Browse everything <ArrowRight size={16} /></button>
    </div>
    {sale.loading ? <ProductGridSkeleton count={8} /> : sale.error
      ? <ErrorNote message={sale.error} retry={sale.reload} />
      : sale.data?.length ? <>
        <p className="sale-count">{sale.data.length} discounted {sale.data.length === 1 ? 'piece' : 'pieces'}</p>
        <ProductGrid products={sale.data} />
      </> : <div className="sale-empty"><Tag size={24} /><h2>New offers are on the way.</h2>
        <p>Explore the latest collection while you wait.</p>
        <button onClick={() => navigate('/latest-arrivals')}>View new arrivals <ArrowRight size={16} /></button>
      </div>}
  </main>;
}
