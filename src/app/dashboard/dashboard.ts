import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { Prodcutservice } from '../services/prodcutservice';


@Component({
  selector: 'app-dashboard',
  imports: [ReactiveFormsModule, RouterLink, RouterLinkActive],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  productForm: FormGroup;
  username: string | null = null;
  selectedProductImage: File | null = null;
  Registrationid: number = 0;
  Categories: any[] = [];
  constructor(private fb: FormBuilder, private productService: Prodcutservice, private router: Router, private cdr: ChangeDetectorRef) {

    this.productForm = this.fb.group({

      ProductName: ['', Validators.required],
      ProductQuantity: [0, [Validators.required, Validators.min(1)]],
      ProductPrice: [0, [Validators.required, Validators.min(0)]],
      ProductDiscount: [0, [Validators.min(0), Validators.max(100)]],
      ProductCategory: [0, Validators.required],
      RegistrationId: [0, Validators.required],
      ProductUnitValue: [0, Validators.required],
      ProductUnit: ['', Validators.required],
      IsActive: [true, Validators.required]


    });

  }

  ngOnInit(): void {
    this.Registrationid = Number(localStorage.getItem('registrationId'));
    this.username = localStorage.getItem('username');
    this.getCategories();
  }
  getCategories(): void {
    this.productService.getCategories()
      .subscribe({

        next: (response) => {

          console.log('Component Response:', response);

          this.Categories = response;
          this.cdr.detectChanges();



        },

        error: (error) => {

          console.error('Get products error:', error);

        }

      });

  }


  saveProduct(): void {

    const formData =
      this.createFormData();


    this.productService
      .AddProdcut(formData)
      .subscribe({

        next: () => {

          alert('Product added successfully');
          this.productForm.reset();

        },

        error: (error) => {

          console.error(error);

          alert('Unable to add product');

        }

      });

  }
  private createFormData(): FormData {

    const formData = new FormData();


    formData.append(
      'ProductName',
      this.productForm.value.ProductName
    );


    formData.append(
      'ProductQuantity',
      this.productForm.value.ProductQuantity
    );


    formData.append(
      'ProductPrice',
      this.productForm.value.ProductPrice
    );


    formData.append(
      'ProductDiscount',
      this.productForm.value.ProductDiscount ?? 0
    );


    formData.append(
      'ProductCategory',
      this.productForm.value.ProductCategory
    );


    formData.append(
      'RegistrationId',
      this.Registrationid.toString()
    );
    formData.append(
      'ProductUnitValue',
      this.productForm.value.ProductUnitValue
    );
    formData.append(
      'ProductUnit',
      this.productForm.value.ProductUnit
    );
    formData.append(
      'IsActive',
      this.productForm.value.IsActive
    );

    if (this.selectedProductImage) {

      formData.append(
        'ProductImage',
        this.selectedProductImage
      );

    }


    return formData;

  }

  onProductImageSelected(event: Event): void {

    const input =
      event.target as HTMLInputElement;


    if (input.files && input.files.length > 0) {

      this.selectedProductImage = input.files[0];

    }

  }
  logout(): void {
    localStorage.clear();

    this.router.navigate(['/login']);
  }
}
