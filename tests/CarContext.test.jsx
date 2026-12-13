import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { CarProvider, useCars } from '../src/context/CarContext';
import { carService } from '../src/services/carService';

jest.mock('../src/services/carService', () => ({
  carService: {
    getCars: jest.fn(),
    createCar: jest.fn(),
    deleteCar: jest.fn()
  }
}));

const sampleCars = [
  { id: 'bmw-m4', name: 'BMW M4', brand: 'BMW', variants: [{ priceCr: 1.2 }] },
  { id: 'audi-r8', name: 'Audi R8', brand: 'Audi', variants: [{ priceCr: 2.5 }] },
  { id: 'porsche-911', name: 'Porsche 911', brand: 'Porsche', variants: [{ priceCr: 1.8 }] },
  { id: 'ferrari-sf90', name: 'Ferrari SF90', brand: 'Ferrari', variants: [{ priceCr: 4.5 }] }
];

function ContextProbe() {
  const {
    cars,
    loading,
    garage,
    comparison,
    bookings,
    toasts,
    toggleGarage,
    toggleComparison,
    addBooking
  } = useCars();

  return (
    <div>
      <span data-testid="loading">{String(loading)}</span>
      <span data-testid="cars-count">{cars.length}</span>
      <span data-testid="garage-count">{garage.length}</span>
      <span data-testid="compare-count">{comparison.length}</span>
      <span data-testid="bookings-count">{bookings.length}</span>
      <span data-testid="latest-toast">{toasts[toasts.length - 1]?.message || ''}</span>
      <button type="button" onClick={() => toggleGarage('bmw-m4')}>Toggle Garage</button>
      <button type="button" onClick={() => toggleComparison('bmw-m4')}>Add 1</button>
      <button type="button" onClick={() => toggleComparison('audi-r8')}>Add 2</button>
      <button type="button" onClick={() => toggleComparison('porsche-911')}>Add 3</button>
      <button type="button" onClick={() => toggleComparison('ferrari-sf90')}>Add 4</button>
      <button
        type="button"
        onClick={() => addBooking({ name: 'Aarav', email: 'aarav@test.com', carId: 'bmw-m4', preferredDate: '2027-01-15' })}
      >
        Book
      </button>
    </div>
  );
}

describe('CarContext', () => {
  beforeEach(() => {
    window.localStorage.clear();
    carService.getCars.mockResolvedValue(sampleCars);
  });

  test('loads cars and supports garage and 3-car comparison limit', async () => {
    render(
      <CarProvider>
        <ContextProbe />
      </CarProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false');
    });
    expect(screen.getByTestId('cars-count')).toHaveTextContent('4');

    fireEvent.click(screen.getByText('Toggle Garage'));
    expect(screen.getByTestId('garage-count')).toHaveTextContent('1');
    fireEvent.click(screen.getByText('Toggle Garage'));
    expect(screen.getByTestId('garage-count')).toHaveTextContent('0');

    fireEvent.click(screen.getByText('Add 1'));
    fireEvent.click(screen.getByText('Add 2'));
    fireEvent.click(screen.getByText('Add 3'));
    expect(screen.getByTestId('compare-count')).toHaveTextContent('3');

    fireEvent.click(screen.getByText('Add 4'));
    expect(screen.getByTestId('compare-count')).toHaveTextContent('3');
    expect(screen.getByTestId('latest-toast')).toHaveTextContent('Compare up to three cars at a time.');
  });

  test('recovers safely when localStorage contains malformed or wrong-type data', async () => {
    window.localStorage.setItem('autoverse:garage', 'null');
    window.localStorage.setItem('autoverse:comparison', '{bad-json');

    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <CarProvider>
        <ContextProbe />
      </CarProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false');
    });
    expect(screen.getByTestId('garage-count')).toHaveTextContent('0');
    expect(screen.getByTestId('compare-count')).toHaveTextContent('0');

    await act(async () => {
      fireEvent.click(screen.getByText('Book'));
    });
    expect(screen.getByTestId('bookings-count')).toHaveTextContent('1');

    errorSpy.mockRestore();
  });
});
