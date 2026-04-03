import { describe, it, expect, beforeEach, vi } from 'vitest';
import { NotificationChannelDispatcher } from './notification_channel_dispatcher';

describe('NotificationChannelDispatcher', () => {
  let dispatcher: NotificationChannelDispatcher;
  let consoleChannel: ReturnType<typeof vi.fn>;
  let webhookChannel: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    dispatcher = new NotificationChannelDispatcher();
    consoleChannel = vi.fn().mockResolvedValue(undefined);
    webhookChannel = vi.fn().mockResolvedValue(undefined);
  });

  it('starts with no channels', () => {
    expect(dispatcher.channelCount()).toBe(0);
  });

  it('register adds a channel', () => {
    dispatcher.register('console', consoleChannel);
    expect(dispatcher.channelCount()).toBe(1);
  });

  it('unregister removes a channel', () => {
    dispatcher.register('console', consoleChannel);
    dispatcher.unregister('console');
    expect(dispatcher.channelCount()).toBe(0);
  });

  it('dispatch calls all registered channels', async () => {
    dispatcher.register('console', consoleChannel);
    dispatcher.register('webhook', webhookChannel);
    await dispatcher.dispatch({ level: 'info', message: 'hello' });
    expect(consoleChannel).toHaveBeenCalledOnce();
    expect(webhookChannel).toHaveBeenCalledOnce();
  });

  it('dispatch passes notification payload to channels', async () => {
    dispatcher.register('console', consoleChannel);
    const payload = { level: 'warn' as const, message: 'low budget', data: { remaining: 2 } };
    await dispatcher.dispatch(payload);
    expect(consoleChannel).toHaveBeenCalledWith(payload);
  });

  it('dispatch with no channels does not throw', async () => {
    await expect(dispatcher.dispatch({ level: 'info', message: 'test' })).resolves.not.toThrow();
  });

  it('dispatch continues to other channels when one fails', async () => {
    const failingChannel = vi.fn().mockRejectedValue(new Error('network error'));
    dispatcher.register('failing', failingChannel);
    dispatcher.register('ok', consoleChannel);
    await dispatcher.dispatch({ level: 'error', message: 'oops' });
    expect(consoleChannel).toHaveBeenCalledOnce();
  });

  it('hasChannel returns correct boolean', () => {
    dispatcher.register('x', consoleChannel);
    expect(dispatcher.hasChannel('x')).toBe(true);
    expect(dispatcher.hasChannel('y')).toBe(false);
  });

  it('dispatchCount tracks total dispatched notifications', async () => {
    dispatcher.register('c', consoleChannel);
    await dispatcher.dispatch({ level: 'info', message: 'a' });
    await dispatcher.dispatch({ level: 'info', message: 'b' });
    expect(dispatcher.dispatchCount()).toBe(2);
  });

  it('errorCount tracks channels that threw', async () => {
    const bad = vi.fn().mockRejectedValue(new Error('boom'));
    dispatcher.register('bad', bad);
    await dispatcher.dispatch({ level: 'info', message: 'test' });
    expect(dispatcher.errorCount()).toBe(1);
  });
});
