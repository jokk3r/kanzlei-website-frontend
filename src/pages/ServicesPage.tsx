import { useLocation } from 'react-router-dom';
import Services from './../components/Services/Services';

const ServicesPage = () => {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const field = params.get('field') || undefined;

  return <Services activeService={field} />;
};

export default ServicesPage;
