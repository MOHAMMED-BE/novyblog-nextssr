import { createApi } from './createApi'
import { env } from '@/configs/env'

export const apiServer = createApi(env.apiUrl)