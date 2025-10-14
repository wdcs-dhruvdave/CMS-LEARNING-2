import type { CollectionConfig } from 'payload'

import { authenticated } from '../../access/authenticated'

export const Users: CollectionConfig = {
  slug: 'users',
  access: {
    admin: authenticated,
    create: authenticated,
    delete: authenticated,
    read: authenticated,
    update: authenticated,
  },
  admin: {
    defaultColumns: ['name', 'email'],
    useAsTitle: 'name',
  },
  auth: true,
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'role',
      type: 'select',
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Employer', value: 'employer' },
        { label: 'Candidate', value: 'candidate' },
      ],
      required: true,
      defaultValue: 'candidate',
    },
    {
      name: 'company',
      type: 'relationship',
      relationTo: 'companies', // Links to our new collection
      admin: {
        condition: ({ role }) => role === 'employer',
      },
    },
  ],
  timestamps: true,
}
