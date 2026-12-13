import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { CarProvider, useCars } from '../src/context/CarContext';
import TestDriveModal from '../src/components/TestDriveModal';
import { carService } from '../src/services/carService';
import { getTomorrowDate } from '../src/utils/carHelpers';

jest.mock('../src/services/carService', () => ({
  carService: {
    getCars: jest.fn(),
    createCar: jest.fn(),
    deleteCar: jest.fn()
  }
}));

const sampleCars = [
  { id: 'bmw-m4', name: 'BMW M4', brand: 'BMW', variants: [{ priceCr: 1.2 }] }
];

function ModalHarness({ onClose }) {
  const { bookings } = useCars();
  return (
    <div>
      <span data-testid="saved-booking">{bookings[0] ? `${bookings[0].type}|${bookings[0].preferredDate}` : 'none'}</span>
      <TestDriveModal car={sampleCars[0]} cars={sampleCars} onClose={onClose} />
    </div>
  );
}

describe('TestDriveModal', () => {
  beforeEach(() => {
    window.localStorage.clear();
    carService.getCars.mockResolvedValue(sampleCars);
  });

  test('validates required inputs and normalizes saved booking payload', async () => {
    const onClose = jest.fn();
    render(
      <CarProvider>
        <ModalHarness onClose={onClose} />
      </CarProvider>
    );

    await waitFor(() => {
      expect(carService.getCars).toHaveBeenCalled();
    });

    fireEvent.click(screen.getByRole('button', { name: /Request a test drive/i }));
    expect(screen.getByText('Enter your name (at least 2 characters).')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid phone number.')).toBeInTheDocument();
    expect(screen.getByText('Choose a future date.')).toBeInTheDocument();

    const tomorrow = getTomorrowDate();
    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: 'Rohan Sharma' } });
    fireEvent.change(screen.getByLabelText(/Email address/i), { target: { value: 'rohan@example.com' } });
    fireEvent.change(screen.getByLabelText(/Phone number/i), { target: { value: '9876543210' } });
    fireEvent.change(screen.getByLabelText(/Preferred date/i), { target: { value: tomorrow } });

    fireEvent.click(screen.getByRole('button', { name: /Request a test drive/i }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('saved-booking')).toHaveTextContent(`Book a Test Drive|${tomorrow}`);
  });

  test('closes when Escape is pressed', async () => {
    const onClose = jest.fn();
    render(
      <CarProvider>
        <ModalHarness onClose={onClose} />
      </CarProvider>
    );

    await waitFor(() => {
      expect(carService.getCars).toHaveBeenCalled();
    });

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
