import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-error-component',
  imports: [],
  templateUrl: './error-component.html',
  styleUrl: './error-component.scss',
})
export class ErrorComponent implements OnInit {

  statusCode!: number;
  errorMessage = '';

  constructor(private router: Router) {}

  ngOnInit(): void {

    const navigation = this.router.getCurrentNavigation();

    this.statusCode =
      navigation?.extras.state?.['statusCode'];

    this.errorMessage =
      navigation?.extras.state?.['message']
      || 'Something went wrong.';
  }
}
