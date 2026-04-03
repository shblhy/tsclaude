import { RBAC } from './rbac';

async function test(name: string, fn: () => void) {
  try {
    fn();
    console.log(`✓ ${name}`);
  } catch (e: any) {
    console.error(`✗ ${name}`);
    console.error(`  ${e.message}`);
    process.exit(1);
  }
}

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

function main() {
  test('should add role with permissions', () => {
    const rbac = new RBAC();
    rbac.addRole('admin', ['read', 'write', 'delete']);
    rbac.assignRole('user1', 'admin');
    assert(rbac.hasPermission('user1', 'read'), 'Should have read permission');
    assert(rbac.hasPermission('user1', 'write'), 'Should have write permission');
    assert(rbac.hasPermission('user1', 'delete'), 'Should have delete permission');
  });

  test('should assign multiple roles', () => {
    const rbac = new RBAC();
    rbac.addRole('reader', ['read']);
    rbac.addRole('writer', ['write']);
    rbac.assignRole('user1', 'reader');
    rbac.assignRole('user1', 'writer');
    assert(rbac.hasPermission('user1', 'read'), 'Should have read permission');
    assert(rbac.hasPermission('user1', 'write'), 'Should have write permission');
  });

  test('should revoke role', () => {
    const rbac = new RBAC();
    rbac.addRole('admin', ['read', 'write']);
    rbac.assignRole('user1', 'admin');
    rbac.revokeRole('user1', 'admin');
    assert(!rbac.hasPermission('user1', 'read'), 'Should not have read permission');
  });

  test('should return false for non-existent user', () => {
    const rbac = new RBAC();
    rbac.addRole('admin', ['read']);
    assert(!rbac.hasPermission('unknown', 'read'), 'Should return false');
  });

  test('should throw when assigning non-existent role', () => {
    const rbac = new RBAC();
    try {
      rbac.assignRole('user1', 'unknown');
      throw new Error('Should have thrown');
    } catch (e: any) {
      assert(e.message.includes('does not exist'), 'Wrong error message');
    }
  });

  test('should get user roles', () => {
    const rbac = new RBAC();
    rbac.addRole('admin', ['read']);
    rbac.addRole('editor', ['write']);
    rbac.assignRole('user1', 'admin');
    rbac.assignRole('user1', 'editor');
    const roles = rbac.getUserRoles('user1');
    assert(roles.length === 2, 'Wrong roles count');
    assert(roles.includes('admin'), 'Should include admin');
    assert(roles.includes('editor'), 'Should include editor');
  });

  test('should return empty array for user with no roles', () => {
    const rbac = new RBAC();
    const roles = rbac.getUserRoles('unknown');
    assert(roles.length === 0, 'Should return empty array');
  });

  console.log('✅ All tests passed');
}

main();
