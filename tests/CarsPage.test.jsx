import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import carsData from '../src/data/cars.json';
import { CarProvider } from '../src/context/CarContext';
import CarsPage from '../src/pages/CarsPage';
import { carService } from '../src/services/carService';

jest.mock('../src/services/carService', () => ({
  carService: {
    getCars: jest.fn(),
    createCar: jest.fn(),
    deleteCar: jest.fn()
  }
}));

function renderCarsPage(initialEntry = '/cars') {
  return render(
    <CarProvider>
      <MemoryRouter
        initialEntries={[initialEntry]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route path="/cars" element={<CarsPage />} />
        </Routes>
      </MemoryRouter>
    </CarProvider>
  );
}

function getResultsCount() {
  const paragraph = screen.getByText(/to explore/i).closest('p');
  return Number(paragraph.textContent.match(/\d+/)[0]);
}

describe('CarsPage filtering and URL sync', () => {
  beforeEach(() => {
    window.localStorage.clear();
    carService.getCars.mockResolvedValue(carsData);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('reads initial fuel filter from URL and includes all 33 cars across transmissions', async () => {
    renderCarsPage('/cars?fuel=Electric');

    await waitFor(() => {
      expect(screen.getByText(/Lucid Air/i)).toBeInTheDocument();
    });
    expect(getResultsCount()).toBe(4);

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(getResultsCount()).toBe(33);

    fireEvent.change(screen.getByLabelText('Filter by transmission'), { target: { value: 'manual' } });
    const manualCount = getResultsCount();

    fireEvent.change(screen.getByLabelText('Filter by transmission'), { target: { value: 'automatic' } });
    const autoCount = getResultsCount();

    expect(manualCount + autoCount).toBe(33);
  });

  test('debounced search filters cars by name or brand', async () => {
    renderCarsPage('/cars');

    await waitFor(() => {
      expect(screen.getByText(/BMW M4/i)).toBeInTheDocument();
    });
    expect(getResultsCount()).toBe(33);

    jest.useFakeTimers();
    fireEvent.change(screen.getByPlaceholderText('Search cars or brands'), { target: { value: 'Jesko' } });
    act(() => {
      jest.advanceTimersByTime(350);
    });

    expect(screen.getByText('Koenigsegg Jesko')).toBeInTheDocument();
    expect(getResultsCount()).toBe(1);
  });
});
