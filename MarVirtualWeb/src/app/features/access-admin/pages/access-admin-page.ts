import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthSessionService } from '../../../core/auth/auth-session.service';

@Component({
  selector: 'app-access-admin-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './access-admin-page.html',
  styleUrl: './access-admin-page.scss',
})
export class AccessAdminPage {
  readonly sidebarCollapsed = signal(true);
  readonly sidebarHovered = signal(false);
  readonly profileMenuOpen = signal(false);

  constructor(private readonly authSession: AuthSessionService) {}

  logout(): void {
    void this.authSession.logout();
  }

  toggleSidebar(): void {
    this.sidebarCollapsed.update((collapsed) => !collapsed);
    this.sidebarHovered.set(false);
  }

  expandSidebarOnHover(): void {
    if (this.sidebarCollapsed()) this.sidebarHovered.set(true);
  }

  collapseSidebarOnLeave(): void {
    this.sidebarHovered.set(false);
  }

  toggleProfileMenu(event: MouseEvent): void {
    event.stopPropagation();
    this.profileMenuOpen.update((open) => !open);
  }

  closeProfileMenu(): void {
    this.profileMenuOpen.set(false);
  }
}
