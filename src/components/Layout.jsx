import Navbar from './Header';
import Footer from './Footer';
import PickupBasket from './PickupBasket';
import { useLocation } from 'react-router-dom';

const Layout = ({ children }) => {
  const { pathname } = useLocation();
  const isPickupCheckout = pathname.startsWith('/marketplace/checkout/');
  const isAccountRoute = pathname.startsWith('/my-account');
  return (
    <div className={isPickupCheckout ? 'site-layout checkout-route-layout' : isAccountRoute ? 'site-layout account-route-layout' : 'site-layout'}>
      <Navbar />
      <main>
        {children}
      </main>
      <Footer />
      <PickupBasket />
    </div>
  );
};

export default Layout;
