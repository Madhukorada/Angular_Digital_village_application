import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Prodcutservice } from '../services/prodcutservice';
import { RouterLink, RouterLinkActive } from '@angular/router';

declare var bootstrap: any;
@Component({
  selector: 'app-prodcuts',
  imports: [ReactiveFormsModule, RouterLink, RouterLinkActive],
  templateUrl: './prodcuts.html',
  styleUrl: './prodcuts.scss',
})
export class Prodcuts implements OnInit {

  products: any[] = [];
  Categories: any[] = [];

  productForm!: FormGroup;

  isEditMode = false;

  selectedProductId: number | null = null;

  selectedProductImage: File | null = null;
  Registrationid: number = 0;


  constructor(
    private fb: FormBuilder,
    private productService: Prodcutservice, private cdr: ChangeDetectorRef
  ) {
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
    this.getProducts(this.Registrationid);
    this.getCategories();
  }




  getProducts(Registrationid: number): void {
    console.log('Calling Get Products API...');
    this.productService.getProductsbyid(Registrationid)
      .subscribe({

        next: (response) => {

          console.log('Component Response:', response);

          this.products = response;
          this.cdr.detectChanges();

          console.log('Products array:', this.products);

        },

        error: (error) => {

          console.error('Get products error:', error);

        }

      });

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

          console.error('Get Categories  error:', error);

        }

      });

  }





  openAddProductModal(): void {

    this.isEditMode = false;

    this.selectedProductId = null;

    this.selectedProductImage = null;


    this.productForm.reset({

      ProductName: '',

      ProductQuantity: 0,

      ProductPrice: 0,

      ProductDiscount: 0,

      ProductCategory: '',

      RegistrationId: this.Registrationid,
      ProductUnitValue: 0,

      ProductUnit: '',

      IsActive: true

    });


    this.openModal();

  }




  openEditProductModal(product: any): void {

    this.isEditMode = true;

    this.selectedProductId = product.productId;

    this.selectedProductImage = null;


    this.productForm.patchValue({

      ProductName: product.productName,

      ProductQuantity: product.productQuantity,

      ProductPrice: product.productPrice,

      ProductDiscount: product.productDiscount,

      ProductCategory: product.productCategory,

      RegistrationId: product.registrationId,
      ProductUnitValue: product.ProductUnitValue,
      ProductUnit: product.ProductUnit,
      IsActive: product.IsActive

    });


    this.openModal();

  }




  private openModal(): void {

    const modalElement =
      document.getElementById('productModal');

    if (modalElement) {

      const modal =
        new bootstrap.Modal(modalElement);

      modal.show();

    }

  }




  onProductImageSelected(event: Event): void {

    const input =
      event.target as HTMLInputElement;


    if (input.files && input.files.length > 0) {

      this.selectedProductImage = input.files[0];

    }

  }




  saveProduct(): void {

    if (this.productForm.invalid) {

      this.productForm.markAllAsTouched();

      return;

    }


    if (this.isEditMode) {

      this.updateProduct();

    } else {

      this.addProduct();

    }

  }




  addProduct(): void {

    const formData =
      this.createFormData();


    this.productService
      .AddProdcut(formData)
      .subscribe({

        next: () => {

          alert('Product added successfully');

          this.closeModal();

          this.getProducts(this.Registrationid);

        },

        error: (error) => {

          console.error(error);

          alert('Unable to add product');

        }

      });

  }




  updateProduct(): void {

    if (this.selectedProductId === null) {

      return;

    }


    const formData =
      this.createFormData();
    formData.append(
      'ProductId',
      this.selectedProductId.toString()
    );
    formData.forEach((value, key) => {
      console.log(key, value);
    });

    this.productService
      .updateProduct(
        this.selectedProductId,
        formData
      )
      .subscribe({

        next: () => {

          alert('Product updated successfully');

          this.closeModal();


          this.getProducts(this.Registrationid);

        },

        error: (error) => {

          console.error(error);

          alert('Unable to update product');

        }

      });

  }


  // CREATE FORMDATA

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


  // DELETE PRODUCT

  deleteProduct(productId: number): void {

    const result =
      confirm(
        'Are you sure you want to delete this product?'
      );


    if (!result) {

      return;

    }


    this.productService
      .deleteProduct(productId)
      .subscribe({

        next: () => {

          alert('Product deleted successfully');

          this.getProducts(this.Registrationid);

        },

        error: (error) => {

          console.error(error);

          alert('Unable to delete product');

        }

      });

  }


  // CLOSE MODAL

  closeModal(): void {

    const modalElement =
      document.getElementById('productModal');


    if (modalElement) {

      const modal =
        bootstrap.Modal.getInstance(modalElement);

      modal?.hide();

    }

  }

}
