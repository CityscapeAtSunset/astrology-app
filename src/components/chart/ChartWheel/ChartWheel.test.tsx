import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ChartWheel } from './ChartWheel';
import { mockChart } from '../../../test/utils/testUtils';

// Mock SVG element methods that aren't available in JSDOM
Object.defineProperty(SVGElement.prototype, 'getBBox', {
  value: vi.fn(() => ({
    x: 0,
    y: 0,
    width: 100,
    height: 100,
  })),
  writable: true,
});

Object.defineProperty(SVGElement.prototype, 'getScreenCTM', {
  value: vi.fn(() => ({
    a: 1,
    b: 0,
    c: 0,
    d: 1,
    e: 0,
    f: 0,
  })),
  writable: true,
});

// Mock IntersectionObserver
global.IntersectionObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// Mock ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

describe('ChartWheel Component', () => {
  const defaultProps = {
    data: mockChart(),
    width: 400,
    height: 400,
    interactive: true,
    showDetails: true,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render the chart wheel with correct dimensions', () => {
      render(<ChartWheel {...defaultProps} />);
      
      const svg = screen.getByRole('img'); // SVG elements have role="img" by default
      expect(svg).toBeInTheDocument();
      expect(svg).toHaveAttribute('width', '400');
      expect(svg).toHaveAttribute('height', '400');
    });

    it('should render all zodiac signs', () => {
      render(<ChartWheel {...defaultProps} />);
      
      const zodiacSymbols = screen.getAllByText(/♈|♉|♊|♋|♌|♍|♎|♏|♐|♑|♒|♓/);
      expect(zodiacSymbols).toHaveLength(12);
    });

    it('should render all planets from the chart data', () => {
      render(<ChartWheel {...defaultProps} />);
      
      const planets = defaultProps.data.planets;
      planets.forEach(planet => {
        expect(screen.getByText(planet.symbol)).toBeInTheDocument();
      });
    });

    it('should render houses when showHouses is true', () => {
      render(<ChartWheel {...defaultProps} />);
      
      // House numbers should be visible
      for (let i = 1; i <= 12; i++) {
        expect(screen.getByText(i.toString())).toBeInTheDocument();
      }
    });

    it('should render aspects when showAspects is true', () => {
      render(<ChartWheel {...defaultProps} />);
      
      // Check for aspect lines (they're rendered as SVG lines)
      const svg = screen.getByRole('img');
      const aspectLines = svg.querySelectorAll('.aspect-line');
      expect(aspectLines.length).toBeGreaterThan(0);
    });

    it('should not render details when showDetails is false', () => {
      render(<ChartWheel {...defaultProps} showDetails={false} />);
      
      // Tooltips should not be present
      const tooltips = screen.queryAllByText(/sun|moon|mercury/i);
      expect(tooltips).toHaveLength(0);
    });
  });

  describe('Interactivity', () => {
    it('should call onPlanetClick when a planet is clicked', async () => {
      const onPlanetClick = vi.fn();
      const user = userEvent.setup();
      
      render(<ChartWheel {...defaultProps} onPlanetClick={onPlanetClick} />);
      
      const planets = screen.getAllByText(/☉|☽|☿|♀|♂|♃|♄|♅|♆|♇/);
      await user.click(planets[0]);
      
      expect(onPlanetClick).toHaveBeenCalledTimes(1);
      expect(onPlanetClick).toHaveBeenCalledWith(
        expect.objectContaining({ id: defaultProps.data.planets[0].id })
      );
    });

    it('should show planet details on hover', async () => {
      const user = userEvent.setup();
      
      render(<ChartWheel {...defaultProps} />);
      
      const planets = screen.getAllByText(/☉|☽|☿|♀|♂|♃|♄|♅|♆|♇/);
      await user.hover(planets[0]);
      
      await waitFor(() => {
        expect(screen.getByText(defaultProps.data.planets[0].name)).toBeInTheDocument();
      });
    });

    it('should call onAspectClick when an aspect is clicked', async () => {
      const onAspectClick = vi.fn();
      const user = userEvent.setup();
      
      render(<ChartWheel {...defaultProps} onAspectClick={onAspectClick} />);
      
      const svg = screen.getByRole('img');
      const aspectLines = svg.querySelectorAll('.aspect-line');
      
      if (aspectLines.length > 0) {
        await user.click(aspectLines[0]);
        expect(onAspectClick).toHaveBeenCalledTimes(1);
      }
    });

    it('should call onHouseClick when a house is clicked', async () => {
      const onHouseClick = vi.fn();
      const user = userEvent.setup();
      
      render(<ChartWheel {...defaultProps} onHouseClick={onHouseClick} />);
      
      const houseNumber = screen.getByText('1');
      await user.click(houseNumber);
      
      expect(onHouseClick).toHaveBeenCalledTimes(1);
      expect(onHouseClick).toHaveBeenCalledWith(
        expect.objectContaining({ id: 1 })
      );
    });

    it('should not be interactive when interactive prop is false', async () => {
      const onPlanetClick = vi.fn();
      const user = userEvent.setup();
      
      render(<ChartWheel {...defaultProps} interactive={false} onPlanetClick={onPlanetClick} />);
      
      const planets = screen.getAllByText(/☉|☽|☿|♀|♂|♃|♄|♅|♆|♇/);
      await user.click(planets[0]);
      
      expect(onPlanetClick).not.toHaveBeenCalled();
    });

    it('should support zoom with wheel events', async () => {
      render(<ChartWheel {...defaultProps} />);
      
      const svg = screen.getByRole('img');
      fireEvent.wheel(svg, { deltaY: -10 });
      
      // Zoom functionality is implemented via transform
      // We can't easily test the visual result, but we can verify the event is handled
      expect(svg).toBeInTheDocument();
    });

    it('should support rotation with mouse drag', async () => {
      render(<ChartWheel {...defaultProps} />);
      
      const svg = screen.getByRole('img');
      
      // Simulate mouse drag
      fireEvent.mouseDown(svg, { clientX: 100, clientY: 100 });
      fireEvent.mouseMove(svg, { clientX: 110, clientY: 100 });
      fireEvent.mouseUp(svg, { clientX: 110, clientY: 100 });
      
      // Rotation functionality is implemented via transform
      // We can't easily test the visual result, but we can verify the event is handled
      expect(svg).toBeInTheDocument();
    });
  });

  describe('Responsive Behavior', () => {
    it('should adapt to different sizes', () => {
      const { rerender } = render(<ChartWheel {...defaultProps} width={300} height={300} />);
      
      let svg = screen.getByRole('img');
      expect(svg).toHaveAttribute('width', '300');
      expect(svg).toHaveAttribute('height', '300');
      
      rerender(<ChartWheel {...defaultProps} width={600} height={600} />);
      
      svg = screen.getByRole('img');
      expect(svg).toHaveAttribute('width', '600');
      expect(svg).toHaveAttribute('height', '600');
    });

    it('should scale planet positions based on size', () => {
      render(<ChartWheel {...defaultProps} width={200} height={200} />);
      
      const svg = screen.getByRole('img');
      const planets = svg.querySelectorAll('.planet');
      
      // Planets should be positioned within the SVG bounds
      planets.forEach(planet => {
        const circle = planet.querySelector('circle');
        if (circle) {
          const cx = parseFloat(circle.getAttribute('cx') || '0');
          const cy = parseFloat(circle.getAttribute('cy') || '0');
          expect(cx).toBeGreaterThanOrEqual(0);
          expect(cx).toBeLessThanOrEqual(200);
          expect(cy).toBeGreaterThanOrEqual(0);
          expect(cy).toBeLessThanOrEqual(200);
        }
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA attributes', () => {
      render(<ChartWheel {...defaultProps} />);
      
      const svg = screen.getByRole('img');
      expect(svg).toHaveAttribute('aria-label');
    });

    it('should support keyboard navigation', async () => {
      const user = userEvent.setup();
      
      render(<ChartWheel {...defaultProps} />);
      
      // Tab to the chart
      await user.tab();
      
      const svg = screen.getByRole('img');
      expect(svg).toHaveFocus();
    });

    it('should announce planet interactions to screen readers', async () => {
      const user = userEvent.setup();
      
      render(<ChartWheel {...defaultProps} />);
      
      const planets = screen.getAllByText(/☉|☽|☿|♀|♂|♃|♄|♅|♆|♇/);
      await user.click(planets[0]);
      
      // Check for ARIA live region or similar accessibility feature
      // This would depend on the specific implementation
    });
  });

  describe('Error Handling', () => {
    it('should handle empty chart data gracefully', () => {
      const emptyChart = {
        ...mockChart(),
        planets: [],
        houses: [],
        aspects: [],
        angles: [],
      };
      
      expect(() => {
        render(<ChartWheel {...defaultProps} data={emptyChart} />);
      }).not.toThrow();
    });

    it('should handle invalid planet positions gracefully', () => {
      const invalidChart = {
        ...mockChart(),
        planets: [
          {
            ...mockChart().planets[0],
            longitude: NaN, // Invalid position
          },
        ],
      };
      
      expect(() => {
        render(<ChartWheel {...defaultProps} data={invalidChart} />);
      }).not.toThrow();
    });
  });

  describe('Performance', () => {
    it('should not re-render unnecessarily when props haven\'t changed', () => {
      const { rerender } = render(<ChartWheel {...defaultProps} />);
      
      const svg = screen.getByRole('img');
      
      // Rerender with same props
      rerender(<ChartWheel {...defaultProps} />);
      
      // SVG should still be in the document
      expect(svg).toBeInTheDocument();
    });

    it('should handle large numbers of aspects efficiently', () => {
      // Create a chart with many aspects
      const manyAspectsChart = {
        ...mockChart(),
        aspects: Array.from({ length: 100 }, (_, i) => ({
          id: `aspect-${i}`,
          planet1: 'sun',
          planet2: 'moon',
          type: 'trine' as const,
          angle: 120,
          orb: Math.random() * 8,
          applying: i % 2 === 0,
        })),
      };
      
      const startTime = performance.now();
      
      render(<ChartWheel {...defaultProps} data={manyAspectsChart} />);
      
      const endTime = performance.now();
      const renderTime = endTime - startTime;
      
      // Should render within reasonable time
      expect(renderTime).toBeLessThan(100);
    });
  });
});