import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import PlayerAvatar from '../components/game/PlayerAvatar';
import RobotAvatar, { ROBOT_AVATAR_KEYS, isRobotAvatar } from '../components/RobotAvatar';

describe('robot avatars', () => {
  it('has 12 keys and renders each as inline svg', () => {
    expect(ROBOT_AVATAR_KEYS).toHaveLength(12);
    for (const k of ROBOT_AVATAR_KEYS) {
      const { container, unmount } = render(<RobotAvatar avatar={k} />);
      expect(container.querySelector('svg')).toHaveAttribute('data-avatar', k);
      unmount();
    }
    expect(isRobotAvatar('robot-13')).toBe(false);
  });
  it('PlayerAvatar shows the robot svg for robot-N keys and a fallback otherwise', () => {
    const { container, rerender } = render(<PlayerAvatar player={{ username: 'Bot Meera', isRobot: true, avatar: 'robot-5' }} />);
    expect(container.querySelector('svg[data-avatar="robot-5"]')).toBeInTheDocument();
    expect(screen.getAllByTitle('Bot Meera').length).toBeGreaterThan(0);
    rerender(<PlayerAvatar player={{ username: 'Bot X', isRobot: true, avatar: null }} />);
    expect(container.querySelector('svg[data-avatar]')).toBeNull();
    expect(screen.getByTitle('Robot')).toBeInTheDocument();
    rerender(<PlayerAvatar player={{ username: 'alice', avatar: 'avatar-2' }} />);
    expect(screen.getByRole('img', { name: 'alice' })).toBeInTheDocument();
  });
});
