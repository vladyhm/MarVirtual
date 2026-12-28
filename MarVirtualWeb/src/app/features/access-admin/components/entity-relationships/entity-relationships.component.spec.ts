import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { EntityRelationshipsComponent } from './entity-relationships.component';

describe('EntityRelationshipsComponent catalog counts', () => {
  it('starts guided user registration from the Users plus action', async () => {
    await TestBed.configureTestingModule({ imports: [EntityRelationshipsComponent] }).compileComponents();
    const fixture = TestBed.createComponent(EntityRelationshipsComponent);
    const started = vi.fn();
    fixture.componentInstance.startUserRegistration.subscribe(started);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button[aria-label="Dar de alta un usuario"]') as HTMLButtonElement | null;
    expect(button).not.toBeNull();
    button?.click();
    expect(started).toHaveBeenCalledOnce();
    fixture.destroy();
  });

  it('turns the Company to Application connector yellow and emits link start', async () => {
    await TestBed.configureTestingModule({ imports: [EntityRelationshipsComponent] }).compileComponents();
    const fixture = TestBed.createComponent(EntityRelationshipsComponent);
    fixture.componentRef.setInput('companyApplicationLinkActive', true);
    const started = vi.fn();
    fixture.componentInstance.startCompanyApplicationLink.subscribe(started);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button[aria-label="Vinculando compañía y aplicación"]') as HTMLButtonElement | null;
    expect(button).not.toBeNull();
    expect(button?.classList.contains('bg-warning')).toBe(true);
    button?.click();
    expect(started).toHaveBeenCalledOnce();
    fixture.destroy();
  });

  it('turns the Screen to Role connector yellow and emits link start', async () => {
    await TestBed.configureTestingModule({ imports: [EntityRelationshipsComponent] }).compileComponents();
    const fixture = TestBed.createComponent(EntityRelationshipsComponent);
    fixture.componentRef.setInput('roleScreenLinkActive', true);
    const started = vi.fn();
    fixture.componentInstance.startRoleScreenLink.subscribe(started);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button[aria-label="Vinculando rol y pantalla"]') as HTMLButtonElement | null;
    expect(button).not.toBeNull();
    expect(button?.classList.contains('bg-warning')).toBe(true);
    button?.click();
    expect(started).toHaveBeenCalledOnce();
    fixture.destroy();
  });

  it('keeps the Role add action and starts user-role linking from the Role-to-User connector', async () => {
    await TestBed.configureTestingModule({ imports: [EntityRelationshipsComponent] }).compileComponents();
    const fixture = TestBed.createComponent(EntityRelationshipsComponent);
    fixture.componentRef.setInput('userRoleLinkActive', true);
    const started = vi.fn();
    fixture.componentInstance.startUserRoleLink.subscribe(started);
    fixture.detectChanges();

    const addRole = fixture.nativeElement.querySelector('button[aria-label="Dar de alta un rol"]') as HTMLButtonElement | null;
    const connector = fixture.nativeElement.querySelector('button[aria-label="Vinculando usuario y rol"]') as HTMLButtonElement | null;
    expect(addRole).not.toBeNull();
    expect(addRole?.classList.contains('relationship-connector')).toBe(false);
    expect(connector).not.toBeNull();
    expect(connector?.classList.contains('bg-warning')).toBe(true);
    connector?.click();
    expect(started).toHaveBeenCalledOnce();
    fixture.destroy();
  });

  it('renders current catalog counts from the API input', async () => {
    await TestBed.configureTestingModule({ imports: [EntityRelationshipsComponent] }).compileComponents();
    const fixture = TestBed.createComponent(EntityRelationshipsComponent);
    fixture.componentRef.setInput('summary', { applications: 7, screens: 21, roles: 14, users: 95, devices: 3 });
    fixture.componentRef.setInput('summaryLoading', false);
    fixture.detectChanges();
    const cards = fixture.nativeElement.textContent as string;
    expect(cards).toContain('7 registradas');
    expect(cards).toContain('21 activas');
    expect(cards).toContain('14 definidos');
    expect(cards).toContain('95 globales');
    expect(cards).toContain('3 activos');
    fixture.destroy();
  });

  it('does not display fabricated numbers while the catalog is unavailable', async () => {
    await TestBed.configureTestingModule({ imports: [EntityRelationshipsComponent] }).compileComponents();
    const fixture = TestBed.createComponent(EntityRelationshipsComponent);
    fixture.componentRef.setInput('summary', null);
    fixture.componentRef.setInput('summaryLoading', false);
    fixture.detectChanges();
    const cards = fixture.nativeElement.textContent as string;
    expect(cards.match(/No disponible/g)).toHaveLength(5);
    expect(cards).not.toMatch(/\b(?:5 registradas|18 activas|13 definidos|93 globales|TURNNO \(prep\.\))/);
    fixture.destroy();
  });
});
