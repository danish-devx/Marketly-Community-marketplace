import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  CircleAlert,
  Leaf,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { useDispatch } from 'react-redux';
import AuthModal from './components/AuthModal.jsx';
import DeleteConfirmDialog from './components/DeleteConfirmDialog.jsx';
import ProductCard from './components/ProductCard.jsx';
import ProductForm from './components/ProductForm.jsx';
import { api, useDeleteProductMutation, useGetProductsQuery } from './services/api.js';
import { supabase } from './lib/supabase.js';
import { sampleProducts } from './data/sampleProducts.js';

const heroImage = 'https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1400&q=90';

export default function App() {
  const dispatch = useDispatch();
  const [session, setSession] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState(null);
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const { data: products = [], isLoading, error } = useGetProductsQuery();
  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();
  const user = session?.user;
  const isPreview = !isLoading && !error && products.length === 0;
  const productsToShow = products.length > 0 ? products : isPreview ? sampleProducts : [];

  useEffect(() => {
    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (sessionError) setNotice({ message: sessionError.message, type: 'error' });
      setSession(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      dispatch(api.util.resetApiState());
    });

    return () => listener.subscription.unsubscribe();
  }, [dispatch]);

  useEffect(() => {
    if (!notice) return undefined;
    const timeoutId = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timeoutId);
  }, [notice]);

  const visibleProducts = productsToShow.filter((product) => {
    const searchText = `${product.title} ${product.description} ${product.category}`.toLowerCase();
    return searchText.includes(search.trim().toLowerCase());
  });

  function requestDelete(product) {
    setDeleteError('');
    setDeleteCandidate(product);
  }

  function closeDeleteDialog() {
    if (isDeleting) return;
    setDeleteCandidate(null);
    setDeleteError('');
  }

  async function handleDelete() {
    if (!deleteCandidate) return;
    try {
      await deleteProduct(deleteCandidate.id).unwrap();
      setDeleteCandidate(null);
      setNotice({ message: 'Your listing has been deleted.', type: 'success' });
    } catch (requestError) {
      setDeleteError(requestError?.data?.message || 'Could not delete the listing. Please try again.');
    }
  }

  async function handleSignOut() {
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) setNotice({ message: signOutError.message, type: 'error' });
    else setNotice({ message: 'You have been signed out.', type: 'success' });
  }

  function startEditing(product) {
    setEditingProduct(product);
    setShowProductForm(true);
  }

  function closeProductForm() {
    setShowProductForm(false);
    setEditingProduct(null);
  }

  function startSelling() {
    if (user) setShowProductForm(true);
    else setShowAuth(true);
  }

  return (
    <div className="min-h-screen overflow-hidden bg-[#fbf8f4] text-ink">
      <header className="sticky top-0 z-30 border-b border-[#eee7df] bg-white/90 shadow-[0_8px_24px_rgba(39,33,30,0.04)] backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 sm:px-8">
          <a className="nav-brand flex items-center gap-2.5" href="#" aria-label="Marketly home">
            <span className="nav-brand-mark flex h-10 w-10 items-center justify-center rounded-[14px] bg-forest text-white shadow-sm">
              <ShoppingBag size={19} strokeWidth={2.2} />
            </span>
            <span className="font-serif text-[1.7rem] font-bold tracking-tight text-ink">marketly<span className="text-forest">.</span></span>
          </a>

          <div className="nav-menu">
            <a className="nav-link nav-link-current" href="#discover">Discover</a>
            <a className="nav-link" href="#our-story">Our story</a>
            <a className="nav-link" href="#sell">Sell with us</a>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {user ? (
              <>
                <span className="hidden max-w-40 truncate text-sm font-medium text-slate-600 sm:block">{user.email}</span>
                <button className="nav-signout button-secondary !px-4 !py-2.5" type="button" onClick={handleSignOut}>Sign out</button>
              </>
            ) : (
              <button className="nav-signin" type="button" onClick={() => setShowAuth(true)}>Sign in</button>
            )}
            <button className="nav-cta button-primary !gap-2 !px-4 !py-2.5 sm:!px-5" type="button" onClick={startSelling}>
              <span className="hidden sm:inline">Sell an item</span><span className="sm:hidden">Sell</span><ArrowRight className="nav-cta-arrow" size={16} />
            </button>
          </div>
        </nav>
      </header>

      <main>
        <section className="hero-grid">
          <div className="hero-layout">
            <div className="hero-copy">
              <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#d8b8a8] bg-[#fffaf6]/80 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-forest">
                <Sparkles size={14} /> A marketplace with a little more heart
              </p>
              <h1 className="hero-heading font-serif font-semibold text-ink">
                Good finds.<br />
                <span className="italic text-forest">Great stories.</span>
              </h1>
              <p className="hero-description text-[#665d57]">
                Discover thoughtful pieces from independent makers and people in your community. Every find has a story.
              </p>
              <div className="hero-actions flex flex-wrap items-center gap-3">
                <a className="button-primary !px-6 !py-3.5" href="#discover">Explore the collection <ArrowDown size={16} /></a>
                <button className="button-secondary !border-[#d8c8bd] !bg-white/60 !px-6 !py-3.5" type="button" onClick={startSelling}>Share something lovely</button>
              </div>
              <div className="hero-trust flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-[#dfd0c6] text-sm text-[#665d57]">
                <span className="inline-flex items-center gap-2"><BadgeCheck size={17} className="text-forest" /> Independent makers</span>
                <span className="inline-flex items-center gap-2"><Leaf size={17} className="text-forest" /> One-of-a-kind finds</span>
              </div>
            </div>

            <div className="hero-visual">
              <div className="hero-photo">
                <img className="h-full w-full object-cover" src={heroImage} alt="Warm, thoughtfully styled home with plants and handcrafted decor" />
              </div>
              <div className="hero-photo-small">
                <img className="aspect-[0.82/1] w-full object-cover" src={sampleProducts[0].image_url} alt="Handmade ceramic vase" />
                <div className="px-3 py-3 sm:px-4">
                  <p className="font-serif text-sm font-semibold text-ink sm:text-base">Made to keep</p>
                  <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-forest sm:text-xs">Made with care</p>
                </div>
              </div>
              <div className="hero-callout">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#fae8de] text-forest"><ShoppingBag size={19} /></span>
                <div>
                  <p className="font-serif text-base font-semibold leading-tight text-ink">A good thing, found.</p>
                  <p className="mt-1 text-xs text-slate-500">A little different. A lot more you.</p>
                </div>
              </div>
              <div className="hero-sticker">
                Find your kind of good
              </div>
            </div>
          </div>
        </section>

        <section id="discover" className="mx-auto max-w-7xl scroll-mt-24 px-5 pb-20 pt-16 sm:px-8 sm:pb-24 sm:pt-24">
          <div className="mb-8 flex flex-col gap-6 lg:mb-10 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="mb-3 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-forest"><span className="h-px w-7 bg-forest" /> The community edit</p>
              <h2 className="font-serif text-4xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl">Things worth finding.</h2>
              <p className="mt-3 max-w-lg text-base leading-7 text-slate-600">Good design, thoughtful details, and pieces you will want to keep around.</p>
            </div>
            <label className="relative block w-full lg:max-w-sm">
              <Search className="absolute left-4 top-3.5 text-slate-400" size={18} />
              <input className="form-input !rounded-full !border-[#e8ded5] !bg-white !py-3.5 !pl-11 shadow-sm" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search finds, makers, categories" aria-label="Search products" />
            </label>
          </div>

          {isPreview && (
            <div className="mb-6 flex flex-col gap-2 rounded-2xl border border-[#ecd9cc] bg-[#fff5ee] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm leading-6 text-[#665d57]"><strong className="text-ink">A little inspiration to get started.</strong> These preview picks are examples only—not saved to your store.</p>
              <button className="shrink-0 text-sm font-bold text-forest hover:underline" type="button" onClick={startSelling}>Create your first listing <ArrowRight className="ml-1 inline" size={15} /></button>
            </div>
          )}

          {error && <p className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">We could not load listings. Check that the API and Supabase are configured, then refresh.</p>}
          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((item) => <div key={item} className="aspect-[0.9/1] animate-pulse rounded-[1.4rem] bg-[#eee5dd]" />)}
            </div>
          ) : visibleProducts.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isOwner={Boolean(!product.isSample && user && user.id === product.created_by)}
                  onEdit={() => startEditing(product)}
                  onDelete={() => requestDelete(product)}
                  isDeleting={isDeleting && deleteCandidate?.id === product.id}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-[1.5rem] border border-dashed border-[#dfd2c8] bg-white/70 px-6 py-16 text-center">
              <p className="font-serif text-2xl font-semibold text-ink">{search ? 'No matching finds yet.' : 'Be the first to share something.'}</p>
              <p className="mt-2 text-slate-600">{search ? 'Try another search.' : 'This collection is waiting for its first listing.'}</p>
              {!search && (
                <button className="button-primary mt-6" type="button" onClick={startSelling}>
                  Add the first item <ArrowRight size={16} />
                </button>
              )}
            </div>
          )}
        </section>

        <section id="sell" className="mx-auto max-w-7xl scroll-mt-24 px-5 pb-16 sm:px-8 sm:pb-20">
          <div className="relative overflow-hidden rounded-[2rem] bg-[#29221e] px-6 py-10 text-white sm:px-12 sm:py-14 lg:px-16">
            <div className="absolute -right-10 -top-24 h-72 w-72 rounded-full bg-forest/40 blur-3xl" />
            <div className="relative flex flex-col gap-7 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#f3b39a]">Your next chapter starts here</p>
                <h2 className="font-serif text-3xl font-semibold leading-tight sm:text-4xl">Have something good to share?</h2>
                <p className="mt-3 max-w-lg text-sm leading-6 text-white/70 sm:text-base">Give a favorite piece a new home. Creating a listing is simple, and your community is already here.</p>
              </div>
              <button className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-bold text-ink transition hover:-translate-y-0.5 hover:bg-[#f7e9e1]" type="button" onClick={startSelling}>
                Start selling <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer id="our-story" className="bg-[#211b18] text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 sm:py-16 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <a className="inline-flex items-center gap-2.5" href="#" aria-label="Marketly home">
              <span className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-forest text-white"><ShoppingBag size={19} /></span>
              <span className="font-serif text-2xl font-bold tracking-tight">marketly<span className="text-[#f3b39a]">.</span></span>
            </a>
            <p className="mt-5 max-w-sm text-sm leading-7 text-white/60">A little marketplace for good things and the good people who make, find, and pass them along.</p>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#f3b39a]">Explore</h3>
            <div className="mt-5 flex flex-col gap-3 text-sm text-white/70">
              <a className="transition hover:text-white" href="#discover">Discover the collection</a>
              <button className="w-fit text-left transition hover:text-white" type="button" onClick={startSelling}>Sell an item</button>
            </div>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#f3b39a]">A better kind of marketplace</h3>
            <p className="mt-5 text-sm leading-7 text-white/70">Made for thoughtful finds, independent makers, and a little less ordinary shopping.</p>
            <a className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-white transition hover:text-[#f3b39a]" href="#discover">Find your next favorite <ArrowUpRight size={15} /></a>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <span>© {new Date().getFullYear()} Marketly. Made for good finds.</span>
            <span>Thoughtful shopping starts with community.</span>
          </div>
        </div>
      </footer>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
      {showProductForm && <ProductForm product={editingProduct} onClose={closeProductForm} />}
      {deleteCandidate && (
        <DeleteConfirmDialog
          product={deleteCandidate}
          error={deleteError}
          isLoading={isDeleting}
          onClose={closeDeleteDialog}
          onConfirm={handleDelete}
        />
      )}
      {notice && (
        <div className={`app-toast ${notice.type === 'error' ? 'app-toast-error' : 'app-toast-success'}`} role={notice.type === 'error' ? 'alert' : 'status'}>
          <span className="app-toast-icon">
            {notice.type === 'error' ? <CircleAlert size={19} /> : <CheckCircle2 size={19} />}
          </span>
          <p>{notice.message}</p>
          <button type="button" className="app-toast-dismiss" onClick={() => setNotice(null)} aria-label="Dismiss notification">
            <X size={17} />
          </button>
        </div>
      )}
    </div>
  );
}
