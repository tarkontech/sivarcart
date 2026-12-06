<?php

declare(strict_types=1);

namespace Tarkontech\SivarCart\Database\Seeders;

use Illuminate\Database\Seeder;
use Tarkontech\SivarCart\Admin\AdminPermissions;
use Tarkontech\SivarCart\Models\StoreRole;

/**
 * Seeds the roles the package ships with.
 */
class StoreRoleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $roles = [
            [
                'slug' => 'owner',
                'name' => 'Dueño',
                'description' => 'Control total de la tienda.',
                'permissions' => ['*'],
            ],
            [
                'slug' => 'manager',
                'name' => 'Administrador',
                'description' => 'Administra el catálogo, los pedidos y los pagos.',
                'permissions' => [
                    'catalog.*',
                    'orders.*',
                    'customers.*',
                    'payments.*',
                    'shipping.*',
                    AdminPermissions::SETTINGS_VIEW,
                    AdminPermissions::SETTINGS_UPDATE,
                ],
            ],
            [
                'slug' => 'staff',
                'name' => 'Empleado',
                'description' => 'Prepara los pedidos y los entrega.',
                'permissions' => [
                    'catalog.view',
                    'orders.view',
                    'orders.update',
                    'payments.view',
                    'customers.view',
                ],
            ],
        ];

        foreach ($roles as $role) {
            StoreRole::query()->updateOrCreate(
                ['slug' => $role['slug']],
                [
                    'name' => $role['name'],
                    'description' => $role['description'],
                    'permissions' => $role['permissions'],
                    'is_system' => true,
                ],
            );
        }
    }
}
