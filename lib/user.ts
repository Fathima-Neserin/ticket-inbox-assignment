import 'server-only'

import { cache } from 'react'
import { api } from './api'
import type { User } from './types'

export const getCurrentUser = cache(() => api<User>('/me'))
