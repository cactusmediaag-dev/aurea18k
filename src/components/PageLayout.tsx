import { useEffect } from 'react';
import AnnouncementBar from '@/components/AnnouncementBar';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import LanguageSuggestionBanner from '@/components/LanguageSuggestionBanner';
import SaleAnnouncementModal from '@/components/SaleAnnouncementModal';
import HalloweenEffects from '@/components/HalloweenEffects';
import BlackFridayModal from '@/components/BlackFridayModal';
import { useUIStore } from '@/stores/uiStore';
import { useLang } from '@/i18n';
import { HALLOWEEN, BLACK_FRIDAY } from '@/lib/seasonal';

interface PageLayoutProps {
  children: React.ReactNode;
}

const PageLayout = ({ children }: PageLayoutProps) => {
  const cartOpen = useUIStore(s => s.cartOpen);
  const setCartOpen = useUIStore(s => s.setCartOpen);
  const lang = useLang();

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('halloween', HALLOWEEN.active);
    document.documentElement.classList.toggle('blackfriday', BLACK_FRIDAY.active);
    return () => document.documentElement.classList.remove('halloween', 'blackfriday');
  }, []);

  return (
    <div className="min-h-screen">
      <AnnouncementBar />
      <Navbar onCartOpen={() => setCartOpen(true)} />
      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
      {children}
      <Footer />
      <LanguageSuggestionBanner />
      {/* One takeover per session: the Black Friday teaser replaces the sale modal while active */}
      {BLACK_FRIDAY.active ? <BlackFridayModal /> : <SaleAnnouncementModal />}
      <HalloweenEffects />
    </div>
  );
};

export default PageLayout;
