import { ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Container } from '@/components/ui/container';
import {
  PackageIcon,
  ShirtIcon,
  SmartphoneIcon,
  ZapIcon,
  ShipIcon,
  FileTextIcon,
  TruckIcon,
  CarIcon,
} from 'lucide-react';
import Link from 'next/link';

const services = [
  {
    id: 'clothing',
    name: 'Clothing & Fashion',
    description: 'Premium quality fashion and apparel for all occasions',
    icon: ShirtIcon,
    color: 'text-blue-600',
  },
  {
    id: 'general_merchandise',
    name: 'General Merchandise',
    description: 'Wide range of consumer goods and everyday essentials',
    icon: PackageIcon,
    color: 'text-green-600',
  },
  {
    id: 'electronics',
    name: 'Electronics',
    description: 'Latest tech gadgets, devices, and accessories',
    icon: SmartphoneIcon,
    color: 'text-purple-600',
  },
  {
    id: 'electricals',
    name: 'Electrical Equipment',
    description: 'Quality electrical appliances and industrial equipment',
    icon: ZapIcon,
    color: 'text-yellow-600',
  },
  {
    id: 'importation',
    name: 'Import Services',
    description: 'Professional import sourcing and logistics worldwide',
    icon: ShipIcon,
    color: 'text-cyan-600',
  },
  {
    id: 'exportation',
    name: 'Export Services',
    description: 'Global export solutions for Nigerian businesses',
    icon: TruckIcon,
    color: 'text-orange-600',
  },
  {
    id: 'contracts',
    name: 'Contracts & Procurement',
    description: 'Government and corporate contract supply services',
    icon: FileTextIcon,
    color: 'text-red-600',
  },
  {
    id: 'vehicles',
    name: 'Vehicle Importation',
    description: 'Car and vehicle import sourcing from verified dealers',
    icon: CarIcon,
    color: 'text-indigo-600',
  },
];

export default function ServicesPage() {
  return (
    <Container className="py-12">
      <div className="mb-12 text-center">
        <h1 className="mb-4 text-4xl font-bold">Our Services</h1>
        <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
          FOLSY provides comprehensive sourcing, supply, and logistics services across multiple
          industries. From fashion to heavy equipment, we deliver quality solutions tailored to
          your needs.
        </p>
        <div className="mt-6">
          <ButtonLink href="/services/request" size="lg">Request a Quote</ButtonLink>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {services.map((service) => (
          <Card key={service.id} className="p-6 transition-shadow hover:shadow-lg">
            <service.icon className={`mb-4 h-12 w-12 ${service.color}`} />
            <h3 className="mb-2 text-xl font-semibold">{service.name}</h3>
            <p className="text-sm text-muted-foreground">{service.description}</p>
          </Card>
        ))}
      </div>

      <div className="mt-16 rounded-lg bg-muted p-8 text-center">
        <h2 className="mb-4 text-2xl font-bold">Need a Custom Solution?</h2>
        <p className="mb-6 text-muted-foreground">
          Whether you need to import a vehicle, source industrial equipment, or fulfill a large
          contract, our team is ready to provide a customized quote based on your specific
          requirements.
        </p>
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <ButtonLink href="/services/request" size="lg" variant="primary">Submit Request</ButtonLink>
          <ButtonLink href="/services/my-requests" size="lg" variant="outline">View My Requests</ButtonLink>
        </div>
      </div>

      <div className="mt-12 grid gap-8 md:grid-cols-3">
        <div className="text-center">
          <div className="mb-4 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
              <span className="text-2xl font-bold text-blue-600">1</span>
            </div>
          </div>
          <h3 className="mb-2 font-semibold">Submit Your Request</h3>
          <p className="text-sm text-muted-foreground">
            Tell us what you need, your budget, and timeline
          </p>
        </div>
        <div className="text-center">
          <div className="mb-4 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
              <span className="text-2xl font-bold text-blue-600">2</span>
            </div>
          </div>
          <h3 className="mb-2 font-semibold">Get a Quote</h3>
          <p className="text-sm text-muted-foreground">
            Our team reviews and provides competitive pricing
          </p>
        </div>
        <div className="text-center">
          <div className="mb-4 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
              <span className="text-2xl font-bold text-blue-600">3</span>
            </div>
          </div>
          <h3 className="mb-2 font-semibold">We Deliver</h3>
          <p className="text-sm text-muted-foreground">
            Confirm and we handle sourcing, shipping, and delivery
          </p>
        </div>
      </div>
    </Container>
  );
}
