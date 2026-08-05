import type { Metadata } from 'next';
import MenuClientPage from './MenuClientPage';
import CustomerQRMenu from './CustomerQRMenu';

export const metadata: Metadata = {
  title: "Menu | Lou's Pizza",
  description: 'Browse our full menu of handcrafted pizzas, sides and drinks.',
};

export default function MenuPage({ searchParams }: { searchParams: { table?: string } }) {
  if (searchParams.table) {
    return <CustomerQRMenu />;
  }
  return <MenuClientPage />;
}
