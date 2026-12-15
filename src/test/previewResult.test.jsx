import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import PreviewResult, { sampleResult } from '../pages/PreviewResult';

const at = (path) => render(
  <MemoryRouter initialEntries={[path]}>
    <Routes><Route path="/preview/result" element={<PreviewResult />} /><Route path="/preview/result/:variant" element={<PreviewResult />} /></Routes>
  </MemoryRouter>
);

describe('dev result preview', () => {
  it('win variant shows the crown title, Team A Wins, confetti and 6 rows', () => {
    at('/preview/result/win');
    expect(screen.getByTestId('result-banner')).toHaveTextContent('You Win!');
    expect(screen.getByText('Team A Wins')).toBeInTheDocument();
    expect(screen.getByTestId('result-confetti')).toBeInTheDocument();
    expect(screen.getByText('6 Rounds Played')).toBeInTheDocument();
    expect(screen.getAllByText('Made').length).toBe(5);
    expect(screen.getAllByText('Failed').length).toBe(1);
  });

  it('lose variant shows the red ribbon, Team B Wins and failed rows', () => {
    at('/preview/result/lose');
    expect(screen.getByTestId('result-banner')).toHaveTextContent('You Lost');
    expect(screen.getByText('Team B Wins')).toBeInTheDocument();
    expect(screen.queryByTestId('result-confetti')).toBeNull();
    expect(screen.getAllByText('Failed').length).toBe(2);
    expect(screen.getByTestId('round-row-5')).toHaveClass('is-fail');
  });

  it('the toggle and the 6/9/12 switch change the screen', () => {
    at('/preview/result');
    expect(screen.getByTestId('result-banner')).toHaveTextContent('You Win!');
    fireEvent.click(screen.getByRole('button', { name: 'Lose' }));
    expect(screen.getByTestId('result-banner')).toHaveTextContent('You Lost');
    fireEvent.click(screen.getByRole('button', { name: '12' }));
    expect(screen.getByText('12 Rounds Played')).toBeInTheDocument();
    expect(screen.getByTestId('round-row-12')).toBeInTheDocument();
    expect(sampleResult('win', 9).rounds).toHaveLength(9);
  });
});
