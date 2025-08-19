// @ts-check

import '@testing-library/jest-dom';
import { act, render, waitFor } from '@testing-library/react';

import { BottomPanel } from '../components/BottomPanel';
import { AuthContext } from '../app/auth/provider';
import { ApiAuth } from '../shared/api/auth';

jest.mock('../shared/api/auth', () => ({
  ApiAuth: {
    logout: jest.fn(() => true),
  },
}));

const mockSetUser = jest.fn();
const mockSetVerified = jest.fn();

describe('Bottom panel', () => {
  /**
     * @typedef {import('../shared/types/user').UserInfo} UserInfo;
     * @type { UserInfo }
     * */
  const user = { email: 'test@example.com', firstName: 'Alex', lastName: 'J' };

  it('renders a circle button for logged user with "logout" link', async () => {
    const { container, getByText } = render(
      <AuthContext.Provider value={{ user, loggedIn: true, setUser: mockSetUser, verified: true, setVerified: mockSetVerified }}>
        <BottomPanel />
      </AuthContext.Provider>
    );

    const div = container.querySelector('#user-circle-icon');
    expect(div).toBeInTheDocument();

    if (div instanceof HTMLElement) {
      // Wrap the click in act to avoid warnings about updates not wrapped in act

      act(() => {
        div.click();
      });
    }

    // Expect the word "logout" (case insensitive) to be on the screen
    const link = getByText(/log\s*out/i);
    expect(link).toBeInTheDocument();

    await waitFor(() => {
      link.click();
      expect(ApiAuth.logout).toHaveBeenCalled();
      expect(mockSetUser).toHaveBeenCalledWith(null);
    });
  });
});
