import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App';
import { useProgress } from './store/progress';

function renderApp(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('academy app', () => {
  beforeEach(() => {
    useProgress.getState().resetProgress();
  });

  it('renders the home hero and original academy image', () => {
    renderApp('/');
    expect(
      screen.getByRole('heading', { name: /learn with a warm lamp/i }),
    ).toBeInTheDocument();
    expect(screen.getByAltText(/samskrita bharati emblem/i)).toBeInTheDocument();
  });

  it('opens Spanish and French courses without crashing', async () => {
    const user = userEvent.setup();
    renderApp('/courses');
    await user.click(screen.getAllByRole('link', { name: /open path/i })[0]!);
    expect(
      screen.getByRole('heading', { name: /sanskrit for beginners/i }),
    ).toBeInTheDocument();

    renderApp('/courses/es');
    expect(
      screen.getByRole('heading', { name: /spanish for beginners/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/hola y adiós/i)).toBeInTheDocument();

    renderApp('/courses/fr');
    expect(
      screen.getByRole('heading', { name: /french for beginners/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/bonjour et au revoir/i)).toBeInTheDocument();
  });

  it('plays a lesson with feedback, hearts, and scoring', async () => {
    const user = userEvent.setup();
    renderApp('/courses/sa/lesson/sa-greetings');
    expect(screen.getAllByLabelText(/hearts remaining/i).length).toBeGreaterThan(0);
    await user.click(screen.getByRole('button', { name: /hello/i }));
    await user.click(screen.getByRole('button', { name: /check/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/correct/i);
    await user.click(screen.getByRole('button', { name: /continue/i }));
    expect(
      screen.getByRole('heading', { name: /what did you hear/i }),
    ).toBeInTheDocument();
  });

  it('shows a 404 for unknown routes', () => {
    renderApp('/missing-page');
    expect(screen.getByRole('heading', { name: /page not found/i })).toBeInTheDocument();
  });

  it('lists the original team', () => {
    renderApp('/team');
    expect(screen.getByText('Alen Aiju George')).toBeInTheDocument();
    expect(screen.getByText('Sukhmanpreet Singh Aulakh')).toBeInTheDocument();
    expect(screen.getByText('Neil Patrick Saldanha')).toBeInTheDocument();
  });
});
