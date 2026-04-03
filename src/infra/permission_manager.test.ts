import {
  PermissionManager,
  type Permission,
  type Role,
} from './permission_manager.js'

async function test(name: string, fn: () => Promise<void>) {
  try {
    await fn()
    console.log(`✓ ${name}`)
  } catch (e: any) {
    console.error(`✗ ${name}`)
    console.error(`  ${e.message}`)
    process.exit(1)
  }
}

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message)
}

;(async () => {
  await test('should grant and check permissions', async () => {
    const pm = new PermissionManager()
    pm.grant('user:123', 'read')

    assert(pm.hasPermission('user:123', 'read'), 'Expected read permission')
    assert(!pm.hasPermission('user:123', 'write'), 'Expected no write permission')
  })

  await test('should revoke permissions', async () => {
    const pm = new PermissionManager()
    pm.grant('user:123', 'read')
    pm.revoke('user:123', 'read')

    assert(!pm.hasPermission('user:123', 'read'), 'Expected no read permission')
  })

  await test('should support roles', async () => {
    const pm = new PermissionManager()
    const adminRole: Role = {
      name: 'admin',
      permissions: ['read', 'write', 'delete'],
    }

    pm.addRole(adminRole)
    pm.assignRole('user:123', 'admin')

    assert(pm.hasPermission('user:123', 'read'), 'Expected read')
    assert(pm.hasPermission('user:123', 'write'), 'Expected write')
    assert(pm.hasPermission('user:123', 'delete'), 'Expected delete')
  })

  await test('should combine direct and role permissions', async () => {
    const pm = new PermissionManager()
    const role: Role = {
      name: 'viewer',
      permissions: ['read'],
    }

    pm.addRole(role)
    pm.assignRole('user:123', 'viewer')
    pm.grant('user:123', 'write')

    assert(pm.hasPermission('user:123', 'read'), 'Expected read from role')
    assert(pm.hasPermission('user:123', 'write'), 'Expected write from direct')
  })

  await test('should remove role', async () => {
    const pm = new PermissionManager()
    const role: Role = {
      name: 'admin',
      permissions: ['read', 'write'],
    }

    pm.addRole(role)
    pm.assignRole('user:123', 'admin')
    pm.removeRole('user:123', 'admin')

    assert(!pm.hasPermission('user:123', 'read'), 'Expected no read')
    assert(!pm.hasPermission('user:123', 'write'), 'Expected no write')
  })

  await test('should list user permissions', async () => {
    const pm = new PermissionManager()
    pm.grant('user:123', 'read')
    pm.grant('user:123', 'write')

    const perms = pm.getPermissions('user:123')
    assert(perms.length === 2, 'Expected 2 permissions')
    assert(perms.includes('read'), 'Expected read')
    assert(perms.includes('write'), 'Expected write')
  })

  console.log('✅ All tests passed')
})()
