import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
    const router = inject(Router);

  return next(req).pipe(

    catchError((error) => {

      console.log('HTTP Error:', error);

      const statusCode = error.status;

      const message =
        error.error?.message || 'Something went wrong.';
 const isLoginRequest = req.url.includes('/api/Auth/login');

      if (statusCode === 401 && !isLoginRequest) {

        localStorage.removeItem('token');

        router.navigate(['/login']);

      }  else if (isLoginRequest && statusCode === 401) {

        // ❗ Wrong username/password
        // Don't navigate anywhere.
        // Let Login component handle the error.
        console.log('Invalid login credentials');

      }
       else {

        router.navigate(['/error'], {
          state: {
            statusCode: statusCode,
            message: message
          }
        });

      }

      return throwError(() => error);
    })

  );
};

