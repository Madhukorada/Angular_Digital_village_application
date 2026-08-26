import { Routes } from '@angular/router';
import { Register } from './register/register';
import { Login } from './login/login';
import { Dashboard } from './dashboard/dashboard';
import { authGuard } from './guards/auth-guard';
import { Prodcuts } from './prodcuts/prodcuts';
import { Customerdashboard } from './customerdashboard/customerdashboard';
import { Sellerdashboard } from './sellerdashboard/sellerdashboard';
import { ErrorComponent } from './error-component/error-component';



export const routes: Routes = [
    {path:'',component:Login},
    {path: 'Signin', component: Register },
    {path:'login',component:Login},
    {path:'dashboard',component:Dashboard,canActivate: [authGuard]},
    {path:'products',component:Prodcuts,canActivate: [authGuard]},
    {path:'customer',component:Customerdashboard,canActivate: [authGuard]},
    {path:'seller',component:Sellerdashboard,canActivate: [authGuard]},
    {path:'error',component:ErrorComponent}
];
