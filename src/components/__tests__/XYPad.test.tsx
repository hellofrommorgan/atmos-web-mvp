import { render, screen, fireEvent } from '@testing-library/react';
import { XYPad } from '../XYPad';

// Mock framer-motion to avoid complex animation testing
jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }: any) => children,
}));

describe('XYPad', () => {
  const mockOnChange = jest.fn();
  const defaultProps = {
    value: { energy: 0.5, sophistication: 0.5 },
    onChange: mockOnChange,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders without crashing', () => {
    render(<XYPad {...defaultProps} />);
    expect(screen.getByText('Calm')).toBeInTheDocument();
    expect(screen.getByText('Vibrant')).toBeInTheDocument();
    expect(screen.getByText('Simple')).toBeInTheDocument();
    expect(screen.getByText('Refined')).toBeInTheDocument();
  });

  it('displays current parameter values', () => {
    render(<XYPad {...defaultProps} />);
    expect(screen.getByText('Energy: 50%')).toBeInTheDocument();
    expect(screen.getByText('Sophistication: 50%')).toBeInTheDocument();
  });

  it('displays different values when props change', () => {
    const { rerender } = render(<XYPad {...defaultProps} />);
    
    rerender(
      <XYPad 
        {...defaultProps} 
        value={{ energy: 0.8, sophistication: 0.3 }}
      />
    );
    
    expect(screen.getByText('Energy: 80%')).toBeInTheDocument();
    expect(screen.getByText('Sophistication: 30%')).toBeInTheDocument();
  });

  it('is disabled when disabled prop is true', () => {
    render(<XYPad {...defaultProps} disabled={true} />);
    
    const container = screen.getByRole('generic');
    expect(container).toHaveClass('cursor-not-allowed');
  });

  it('calls onChange when interacted with', () => {
    render(<XYPad {...defaultProps} />);
    
    // Mock getBoundingClientRect
    const mockGetBoundingClientRect = jest.fn(() => ({
      left: 0,
      top: 0,
      width: 300,
      height: 200,
      right: 300,
      bottom: 200,
    }));
    
    const padContainer = document.querySelector('[style*="touch-action: none"]');
    if (padContainer) {
      Object.defineProperty(padContainer, 'getBoundingClientRect', {
        value: mockGetBoundingClientRect,
      });
      
      fireEvent.pointerDown(padContainer, {
        clientX: 150, // Middle of 300px width
        clientY: 100, // Middle of 200px height
      });
      
      expect(mockOnChange).toHaveBeenCalled();
    }
  });
});