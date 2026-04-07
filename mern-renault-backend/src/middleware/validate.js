export default function validate (schema) {
  return (req, _res, next) => {
    const data = ['body', 'params', 'query'].reduce((acc, key) => {
      if (schema[key]) {
        const { error, value } = schema[key].validate(req[key], { abortEarly: false, stripUnknown: true })
        if (error) {
          const err = new Error('Validation error')
          err.status = 400
          err.details = error.details.map(d => ({ message: d.message, path: d.path }))
          return next(err)
        }
        req[key] = value
      }
      return acc
    }, {})
    next()
  }
}
