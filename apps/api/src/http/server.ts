import fastifyCors from '@fastify/cors'
import fastifyJwt from '@fastify/jwt'
import fastifySwagger from '@fastify/swagger'
import fastifySwaggerUi from '@fastify/swagger-ui'
import { env } from '@saas/env'
import fastify from 'fastify'
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  ZodTypeProvider,
} from 'fastify-type-provider-zod'

import { authRoutes } from './controller/auth/route'
import { metricsRoutes } from './controller/metrics/route'
import { playlistRoutes } from './controller/playlist/route'
import { topRoutes } from './controller/top/routes'
import { userRoutes } from './controller/user/route'
import { auth } from './middlewares/auth'

const app = fastify().withTypeProvider<ZodTypeProvider>()

app.setSerializerCompiler(serializerCompiler)
app.setValidatorCompiler(validatorCompiler)

app.register(fastifySwagger, {
  openapi: {
    info: {
      title: 'Spotify',
      description: 'Full-stack',
      version: '1.0.0',
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  transform: jsonSchemaTransform,
})

app.register(fastifySwaggerUi, {
  routePrefix: '/docs',
})

app.register(fastifyJwt, {
  secret: env.JWT_SECRET,
})

app.register(fastifyCors, {
  origin: true,
})

app.register(auth)

app.register(authRoutes)
app.register(topRoutes)
app.register(playlistRoutes)
app.register(metricsRoutes)
app.register(userRoutes)

app.listen({ port: env.PORT, host: '0.0.0.0' }).then(() => {
  console.log('Server listening on port 3333')
})
