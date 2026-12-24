import { describe, expect, it } from 'vitest';

import {
  normalizeChatMessageInput,
  parseChatMessageMetadata,
  resolveChatMessageUpdate,
} from '@/src/domain/chat/messages';

describe('chat messages', () => {
  it('keeps direct text normalization from creating media messages', () => {
    const result = normalizeChatMessageInput({
      body: 'photo',
      kind: 'media',
    });

    expect(result).toEqual({
      ok: false,
      error: 'Attach a photo, audio, or video.',
    });
  });

  it('parses media attachments from message metadata', () => {
    const metadata = parseChatMessageMetadata('media', {
      media: {
        key: 'chat-media/user/asset.jpg',
        url: 'https://cdn.example.com/chat-media/user/asset.jpg',
        filename: 'asset.jpg',
        mimeType: 'image/jpeg',
        size: 1234,
        type: 'photo',
      },
    });

    expect(metadata).toEqual({
      media: {
        key: 'chat-media/user/asset.jpg',
        url: 'https://cdn.example.com/chat-media/user/asset.jpg',
        filename: 'asset.jpg',
        mimeType: 'image/jpeg',
        size: 1234,
        type: 'photo',
      },
    });
  });

  it('pins and unpins a message of any kind', () => {
    const message = { kind: 'text', metadata: {} };

    expect(
      resolveChatMessageUpdate(message, { action: 'pin' }, 'user'),
    ).toEqual({ ok: true, value: { pinnedAt: expect.any(Date) } });
    expect(
      resolveChatMessageUpdate(message, { action: 'unpin' }, 'user'),
    ).toEqual({ ok: true, value: { pinnedAt: null } });
  });

  it('records a poll vote and rejects votes that do not fit the message', () => {
    const poll = {
      kind: 'poll',
      metadata: {
        poll: {
          options: [
            { id: 'a', text: 'A', voterUserIds: [] },
            { id: 'b', text: 'B', voterUserIds: ['user'] },
          ],
        },
      },
    };
    const error = { ok: false, error: 'Choose a poll option.' };

    expect(
      resolveChatMessageUpdate(
        poll,
        { action: 'vote-poll', optionId: 'a' },
        'user',
      ),
    ).toEqual({
      ok: true,
      value: {
        metadata: {
          poll: {
            options: [
              { id: 'a', text: 'A', voterUserIds: ['user'] },
              { id: 'b', text: 'B', voterUserIds: [] },
            ],
          },
        },
      },
    });
    expect(
      resolveChatMessageUpdate(poll, { action: 'vote-poll' }, 'user'),
    ).toEqual(error);
    expect(
      resolveChatMessageUpdate(
        poll,
        { action: 'vote-poll', optionId: 'missing' },
        'user',
      ),
    ).toEqual(error);
    expect(
      resolveChatMessageUpdate(
        { kind: 'text', metadata: {} },
        { action: 'vote-poll', optionId: 'a' },
        'user',
      ),
    ).toEqual(error);
  });

  it('toggles a todo item and rejects changes that do not fit the message', () => {
    const todo = {
      kind: 'todo',
      metadata: {
        todo: {
          items: [
            { id: 'a', text: 'A', completed: false, completedByUserId: null },
          ],
        },
      },
    };

    expect(
      resolveChatMessageUpdate(
        todo,
        { action: 'toggle-todo', itemId: 'a', completed: true },
        'user',
      ),
    ).toEqual({
      ok: true,
      value: {
        metadata: {
          todo: {
            items: [
              {
                id: 'a',
                text: 'A',
                completed: true,
                completedByUserId: 'user',
              },
            ],
          },
        },
      },
    });
    expect(
      resolveChatMessageUpdate(
        todo,
        { action: 'toggle-todo', itemId: 'a' },
        'user',
      ),
    ).toEqual({ ok: false, error: 'Choose a todo item.' });
  });
});
