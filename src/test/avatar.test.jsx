import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import AvatarPicker from '../components/AvatarPicker';
import UserAvatarArt, { USER_AVATAR_KEYS, normalizeUserAvatar } from '../components/UserAvatarArt';
import PlayerAvatar from '../components/game/PlayerAvatar';

describe('player avatars', () => {
  it('has 12 keys and maps old emoji to a key', () => {
    expect(USER_AVATAR_KEYS).toHaveLength(12);
    expect(normalizeUserAvatar('avatar-3')).toBe('avatar-3');
    expect(normalizeUserAvatar('\u{1F981}')).toBe('avatar-1');
    expect(normalizeUserAvatar('nope')).toBeNull();
  });

  it('picker marks the selected avatar and reports a new pick', () => {
    const onChange = vi.fn();
    render(<AvatarPicker value="avatar-2" onChange={onChange} />);
    expect(screen.getByTestId('pick-avatar-2').getAttribute('aria-checked')).toBe('true');
    fireEvent.click(screen.getByTestId('pick-avatar-5'));
    expect(onChange).toHaveBeenCalledWith('avatar-5');
    fireEvent.keyDown(screen.getByTestId('pick-avatar-2'), { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith('avatar-3');
  });

  it('PlayerAvatar draws the chosen art instead of initials', () => {
    render(<PlayerAvatar player={{ username: 'alice', avatar: 'avatar-4' }} size={40} />);
    expect(screen.getByRole('img', { name: 'alice' })).toBeTruthy();
    expect(screen.queryByText('AL')).toBeNull();
  });

  it('art falls back to avatar-1 for unknown keys', () => {
    render(<UserAvatarArt avatar="x" />);
    expect(screen.getByRole('img', { name: 'Avatar 1' })).toBeTruthy();
  });
});
