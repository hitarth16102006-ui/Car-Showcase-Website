import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { CarProvider } from '../src/context/CarContext';
import CarDetailsPage from '../src/pages/CarDetailsPage';
import { DetailEmi, DetailFeatures, DetailOverview, DetailSpecs } from '../src/pages/CarDetailTabs';
import { carService } from '../src/services/carService';

jest.mock('../src/services/carService', () => ({
  carService: {
    getCars: jest.fn(),
    createCar: jest.fn(),
    deleteCar: jest.fn()
  }
}));

const sampleCar = {
  id: 'bmw-m4',
  name: 'BMW M4',
  brand: 'BMW',
  year: 2024,
  description: 'A twin-turbo inline-six performance coupe.',
  images: { front: '/Images/bmw-m4.png', side: null, interior: null, back: null },
  specs: { engine: '3.0L TwinPower Turbo', transmission: '8-Speed Auto', seating: '4 Seats', fuelType: 'Petrol' },
  features: ['M Carbon Bucket Seats'],
  colors: [{ name: 'Isle of Man Green', hex: '#1e4d3b' }],
  reviews: [{ name: 'Kabir', initials: 'K', rating: 5, text: 'Sharp chassis balance.' }],
  variants: [
    { id: 'comp', label: 'M4 Competition', fuelType: 'Petrol', power: 510, torque: 650, topSpeed: 290, accel: '3.9s', priceCr: 1.2, extraFeatures: [] },
    { id: 'cs', label: 'M4 CS', fuelType: 'Petrol', power: 543, torque: 650, topSpeed: 302, accel: '3.4s', priceCr: 1.6, extraFeatures: ['Carbon Ceramic Brakes'] }
  ]
};

function renderDetails(initialEntry = '/cars/bmw-m4') {
  return render(
    <CarProvider>
      <MemoryRouter
        initialEntries={[initialEntry]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route path="/cars/:id" element={<CarDetailsPage />}>
            <Route index element={<DetailOverview />} />
            <Route path="specs" element={<DetailSpecs />} />
            <Route path="features" element={<DetailFeatures />} />
            <Route path="emi" element={<DetailEmi />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </CarProvider>
  );
}

describe('CarDetailsPage and detail tabs', () => {
  beforeEach(() => {
    window.localStorage.clear();
    carService.getCars.mockResolvedValue([sampleCar]);
  });

  test('renders car details, switches variants, and guards EMI calculator against negative inputs', async () => {
    renderDetails('/cars/bmw-m4');

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'BMW M4' })).toBeInTheDocument();
    });

    expect(screen.getByText('510 bhp')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /M4 CS/i }));
    expect(screen.getByText('543 bhp')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /Specifications/i }));
    expect(screen.getByText('3.0L TwinPower Turbo')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /Features & reviews/i }));
    expect(screen.getByText('Carbon Ceramic Brakes')).toBeInTheDocument();
    expect(screen.queryByText('Made to move you.')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /EMI calculator/i }));
    const amountInput = screen.getByLabelText('Loan amount (₹)');
    fireEvent.change(amountInput, { target: { value: '-5000' } });
    expect(screen.getByText('₹0')).toBeInTheDocument();
  });
});
