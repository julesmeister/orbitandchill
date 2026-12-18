import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { resolveAvatarSrc, isUsableAvatarUrl } from './resolveAvatar';

const cartoon = (name: string) => '/avatars/cartoon-' + name + '.png';
const google = 'https://lh3.googleusercontent.com/a/photo=s96-c';

test('the Google photo is used when no avatar was chosen', () => {
  assert.equal(resolveAvatarSrc({ profilePictureUrl: google, name: 'Jules' }, cartoon), google);
});

test('a chosen avatar wins, like the admin list', () => {
  assert.equal(resolveAvatarSrc({ preferredAvatar: '/avatars/Avatar-3.png', profilePictureUrl: google, name: 'Jules' }, cartoon), '/avatars/Avatar-3.png');
});

test('the generated avatar is only a last resort', () => {
  assert.equal(resolveAvatarSrc({ name: 'Ana' }, cartoon), '/avatars/cartoon-Ana.png');
  assert.equal(resolveAvatarSrc({}, cartoon), '/avatars/cartoon-Anonymous.png');
});

test('initials or unsafe values are never treated as images', () => {
  assert.equal(resolveAvatarSrc({ preferredAvatar: 'JL', profilePictureUrl: google }, cartoon), google);
  assert.equal(resolveAvatarSrc({ profilePictureUrl: 'http://example.com/a.png', name: 'Ana' }, cartoon), '/avatars/cartoon-Ana.png');
});

test('Google https photos are usable (replies used to drop them)', () => {
  assert.equal(isUsableAvatarUrl(google), true);
  assert.equal(isUsableAvatarUrl('/avatars/Avatar-1.png'), true);
});

test('protocol-relative, javascript and empty values are rejected', () => {
  assert.equal(isUsableAvatarUrl('//evil.example/a.png'), false);
  assert.equal(isUsableAvatarUrl('javascript:alert(1)'), false);
  assert.equal(isUsableAvatarUrl(''), false);
  assert.equal(isUsableAvatarUrl(null), false);
});
