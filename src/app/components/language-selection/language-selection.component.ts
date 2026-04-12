import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-language-selection',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './language-selection.component.html',
  styleUrls: ['./language-selection.component.css']
})
export class LanguageSelectionComponent {
  constructor(private router: Router) {}

  selectLanguage(language: string) {
    // Store selected language (could be in service)
    localStorage.setItem('selectedLanguage', language);
    
    // Navigate to ATM menu
    this.router.navigate(['/menu']);
  }

  exit() {
    this.router.navigate(['/']);
  }
}