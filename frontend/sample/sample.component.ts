import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Product {
  productID: number;
  productName: string;
  productPrice: number;
  carrier: string;
}

interface VendorDetail {
  po_Supplier_No: string;
  po_Supplier: string;
}

@Component({
  selector: 'app-sample',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './sample.component.html',
  styleUrls: ['./sample.component.scss'],
})
export class SampleComponent implements OnInit {
  products: Product[] = [];
  showModal: boolean = false;
  showPopup: boolean = false;
  selectedItem: Product | null = null;
  quantity: number = 1;
  vendorDetails: VendorDetail[] = [];
  carrierSearchTerm: string = '';

  @ViewChild('closePopupButton') closePopupButton!: ElementRef;

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    // TODO: Implement in Node.js backend API
    // Fetch product data from API endpoint
    this.products = [
      { productID: 1, productName: 'Product 1', productPrice: 19.99, carrier: 'Carrier A' },
      { productID: 2, productName: 'Product 2', productPrice: 29.99, carrier: 'Carrier B' },
    ];
  }

  openModal(item: Product): void {
    this.selectedItem = item;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.quantity = 1;
  }

  addToCart(): void {
    // TODO: Implement in Node.js backend API
    // Add selected item and quantity to cart via API
    console.log('Adding to cart:', this.selectedItem, this.quantity);
    this.closeModal();
  }

  searchCarrier(): void {
    // TODO: Implement in Node.js backend API
    // Filter products based on carrier search term via API
    console.log('Searching for carrier:', this.carrierSearchTerm);
  }

  openPopup(item: Product): void {
    this.selectedItem = item;
    this.showPopup = true;
    this.loadVendorDetails(item);
  }

  closePopup(): void {
    this.showPopup = false;
  }

  loadVendorDetails(item: Product): void {
    // TODO: Implement in Node.js backend API
    // Fetch vendor details for selected item from API
    this.vendorDetails = [
      { po_Supplier_No: '123', po_Supplier: 'Vendor A' },
      { po_Supplier_No: '456', po_Supplier: 'Vendor B' },
    ];
  }
}