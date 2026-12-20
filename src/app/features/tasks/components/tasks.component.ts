import { Component, ElementRef, effect, inject, OnInit, ChangeDetectorRef, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { ICONS } from '../../../shared/icons';
import { FormsModule } from '@angular/forms';
import {
  TaskService,
  Task,
  CreateTaskRequest,
  UpdateTaskRequest,
} from '../../../core/services/task.service';
import { TaskStats } from '../models/task-stats';
import { SessionService } from '../../../core/services/session.service';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="tasks-container">
      <header class="app-header">
        <div class="header-left">
          <h1><lucide-angular [img]="icons.ClipboardList" [size]="28"></lucide-angular> Mis Tareas</h1>
        </div>
        <div class="header-actions">
          <button (click)="openLogout()" class="btn-logout"><lucide-angular [img]="icons.LogOut" [size]="18"></lucide-angular> Cerrar Sesión</button>
          <button (click)="openLogoutAll()" class="btn-logout"><lucide-angular [img]="icons.MonitorSmartphone" [size]="18"></lucide-angular> Cerrar en todos los dispositivos</button>
        </div>
      </header>

      <section class="welcome-banner" aria-label="Bienvenida">
        <div class="welcome-avatar" aria-hidden="true">{{ initials }}</div>
        <div class="welcome-text">
          <h2>{{ userName ? '¡Bienvenido, ' + userName + '!' : '¡Bienvenido!' }}</h2>
          <p class="welcome-meta">
            <span *ngIf="userEmail">{{ userEmail }}</span>
            <span class="welcome-date">{{ today }}</span>
          </p>
          <p *ngIf="stats" class="welcome-summary">{{ summary }}</p>
        </div>
      </section>

      <div *ngIf="stats" class="stats-section">
        <div class="stats-header">
          <h2><lucide-angular [img]="icons.ChartColumn" [size]="22"></lucide-angular> Resumen de Tareas</h2>
          <span class="completion-badge">{{ stats.completionRate }}% completado</span>
        </div>
        <div class="stats-grid">
          <div class="stat-card total">
            <span class="stat-icon"><lucide-angular [img]="icons.Folder" [size]="26"></lucide-angular></span>
            <span class="stat-value">{{ stats.total }}</span>
            <span class="stat-label">Total</span>
          </div>
          <div class="stat-card pending">
            <span class="stat-icon"><lucide-angular [img]="icons.Clock" [size]="26"></lucide-angular></span>
            <span class="stat-value">{{ stats.pending }}</span>
            <span class="stat-label">Pendientes</span>
          </div>
          <div class="stat-card in-progress">
            <span class="stat-icon"><lucide-angular [img]="icons.RefreshCw" [size]="26"></lucide-angular></span>
            <span class="stat-value">{{ stats.inProgress }}</span>
            <span class="stat-label">En Progreso</span>
          </div>
          <div class="stat-card completed">
            <span class="stat-icon"><lucide-angular [img]="icons.CircleCheck" [size]="26"></lucide-angular></span>
            <span class="stat-value">{{ stats.completed }}</span>
            <span class="stat-label">Completadas</span>
          </div>
          <div class="stat-card cancelled">
            <span class="stat-icon"><lucide-angular [img]="icons.CircleX" [size]="26"></lucide-angular></span>
            <span class="stat-value">{{ stats.cancelled }}</span>
            <span class="stat-label">Canceladas</span>
          </div>
          <div class="stat-card overdue" *ngIf="stats.overdue > 0">
            <span class="stat-icon"><lucide-angular [img]="icons.TriangleAlert" [size]="26"></lucide-angular></span>
            <span class="stat-value">{{ stats.overdue }}</span>
            <span class="stat-label">Vencidas</span>
          </div>
        </div>
        <div class="progress-container">
          <div class="progress-bar">
            <div class="progress-fill" [style.width.%]="stats.completionRate"></div>
          </div>
        </div>
      </div>

      <div class="controls-section">
        <div class="filters-section">
          <span class="filter-label"><lucide-angular [img]="icons.Search" [size]="16"></lucide-angular> Filtrar:</span>
          <div class="filter-buttons">
            <button
              type="button"
              (click)="filterByStatus('ALL')"
              [class.active]="statusFilter === 'ALL'"
              class="filter-btn"
            >
              Todas
            </button>
            <button
              type="button"
              (click)="filterByStatus('PENDING')"
              [class.active]="statusFilter === 'PENDING'"
              class="filter-btn"
            >
              Pendientes
            </button>
            <button
              type="button"
              (click)="filterByStatus('IN_PROGRESS')"
              [class.active]="statusFilter === 'IN_PROGRESS'"
              class="filter-btn"
            >
              En Progreso
            </button>
            <button
              type="button"
              (click)="filterByStatus('COMPLETED')"
              [class.active]="statusFilter === 'COMPLETED'"
              class="filter-btn"
            >
              Completadas
            </button>
            <button
              type="button"
              (click)="filterByStatus('CANCELLED')"
              [class.active]="statusFilter === 'CANCELLED'"
              class="filter-btn"
            >
              Canceladas
            </button>
          </div>
        </div>
        <button *ngIf="!showCreateForm" (click)="showCreateForm = true" class="btn-create">
          <lucide-angular [img]="icons.Plus" [size]="18"></lucide-angular> Nueva Tarea
        </button>
      </div>

      <div *ngIf="showCreateForm" class="form-card create-form">
        <div class="form-header">
          <h3><lucide-angular [img]="icons.Sparkles" [size]="20"></lucide-angular> Crear Nueva Tarea</h3>
          <button (click)="cancelCreate()" class="btn-close" aria-label="Cerrar"><lucide-angular [img]="icons.X" [size]="18"></lucide-angular></button>
        </div>
        <form (ngSubmit)="createTask()">
          <div class="form-row">
            <div class="form-group">
              <label for="title"><lucide-angular [img]="icons.Type" [size]="16"></lucide-angular> Título</label>
              <input
                type="text"
                id="title"
                [(ngModel)]="newTask.title"
                name="title"
                required
                placeholder="¿Qué necesitas hacer?"
                class="form-input"
              />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="description"><lucide-angular [img]="icons.FileText" [size]="16"></lucide-angular> Descripción</label>
              <textarea
                id="description"
                [(ngModel)]="newTask.description"
                name="description"
                placeholder="Agrega más detalles..."
                rows="2"
                class="form-input"
              ></textarea>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="dueDate"><lucide-angular [img]="icons.Calendar" [size]="16"></lucide-angular> Fecha límite</label>
              <input
                type="datetime-local"
                id="dueDate"
                [(ngModel)]="newTask.dueDate"
                name="dueDate"
                class="form-input"
              />
            </div>
          </div>
          <div *ngIf="createError" class="form-error">{{ createError }}</div>
          <div class="form-actions">
            <button type="submit" [disabled]="creating" class="btn-primary">
              @if (creating) {<lucide-angular [img]="icons.Loader" [size]="16" class="spin"></lucide-angular> Creando...} @else {<lucide-angular [img]="icons.Check" [size]="16"></lucide-angular> Crear Tarea}
            </button>
            <button type="button" (click)="cancelCreate()" class="btn-secondary">Cancelar</button>
          </div>
        </form>
      </div>

      <div *ngIf="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Cargando tus tareas...</p>
      </div>

      <div *ngIf="error" class="error-banner" role="alert">{{ error }}</div>

      <div class="tasks-list">
        <div
          *ngFor="let task of filteredTasks"
          class="task-card"
          [class.completed]="task.status === 'COMPLETED'"
          [class.cancelled]="task.status === 'CANCELLED'"
        >
          <div *ngIf="editingTaskId === task.id" class="edit-form">
            <div class="form-header">
              <h3><lucide-angular [img]="icons.Pencil" [size]="20"></lucide-angular> Editar Tarea</h3>
              <button (click)="cancelEdit()" class="btn-close" aria-label="Cerrar"><lucide-angular [img]="icons.X" [size]="18"></lucide-angular></button>
            </div>
            <div class="form-group">
              <label for="edit-title"><lucide-angular [img]="icons.Type" [size]="16"></lucide-angular> Título</label>
              <input id="edit-title" type="text" [(ngModel)]="editTask.title" class="form-input" />
            </div>
            <div class="form-group">
              <label for="edit-description"><lucide-angular [img]="icons.FileText" [size]="16"></lucide-angular> Descripción</label>
              <textarea id="edit-description" [(ngModel)]="editTask.description" rows="2" class="form-input"></textarea>
            </div>
            <div class="form-group">
              <label for="edit-dueDate"><lucide-angular [img]="icons.Calendar" [size]="16"></lucide-angular> Fecha límite</label>
              <input id="edit-dueDate" type="datetime-local" [(ngModel)]="editTask.dueDate" class="form-input" />
            </div>
            <div *ngIf="editError" class="form-error">{{ editError }}</div>
            <div class="form-actions">
              <button (click)="saveEdit(task.id)" [disabled]="saving" class="btn-primary">
                @if (saving) {<lucide-angular [img]="icons.Loader" [size]="16" class="spin"></lucide-angular>} @else {<lucide-angular [img]="icons.Check" [size]="16"></lucide-angular>} Guardar
              </button>
              <button (click)="cancelEdit()" class="btn-secondary">Cancelar</button>
            </div>
          </div>

          <div *ngIf="editingTaskId !== task.id" class="task-content">
            <div class="task-header">
              <div class="task-title-section">
                <span class="status-badge" [class]="'status-' + task.status.toLowerCase()">{{
                  getStatusLabel(task.status)
                }}</span>
                <h3 class="task-title">{{ task.title }}</h3>
              </div>
              <div class="task-actions-header">
                <button (click)="startEdit(task)" class="btn-icon" title="Editar" aria-label="Editar tarea"><lucide-angular [img]="icons.Pencil" [size]="16"></lucide-angular></button>
              </div>
            </div>

            <p *ngIf="task.description" class="task-description">{{ task.description }}</p>

            <div class="task-meta">
              <span *ngIf="task.dueDate" class="meta-item" [class.overdue]="isOverdue(task)">
                <lucide-angular [img]="icons.Calendar" [size]="14"></lucide-angular> {{ formatDate(task.dueDate) }}
                <span *ngIf="isOverdue(task)" class="overdue-badge">Vencida</span>
                <span *ngIf="!isOverdue(task) && getDaysRemaining(task) > 0" class="days-badge"
                  >{{ getDaysRemaining(task) }} días</span
                >
              </span>
            </div>

            <div class="task-actions">
              <button
                *ngIf="task.status === 'PENDING'"
                (click)="changeStatus(task.id, 'IN_PROGRESS')"
                class="btn-action btn-start"
              >
                <lucide-angular [img]="icons.Play" [size]="16"></lucide-angular> Iniciar
              </button>
              <button
                *ngIf="task.status === 'PENDING' || task.status === 'IN_PROGRESS'"
                (click)="changeStatus(task.id, 'COMPLETED')"
                class="btn-action btn-complete"
              >
                <lucide-angular [img]="icons.Check" [size]="16"></lucide-angular> Completar
              </button>
              <button
                *ngIf="task.status === 'PENDING' || task.status === 'IN_PROGRESS'"
                (click)="changeStatus(task.id, 'CANCELLED')"
                class="btn-action btn-cancel-action"
              >
                <lucide-angular [img]="icons.X" [size]="16"></lucide-angular> Cancelar
              </button>
              <button
                *ngIf="task.status === 'CANCELLED'"
                (click)="changeStatus(task.id, 'PENDING')"
                class="btn-action btn-reopen"
              >
                <lucide-angular [img]="icons.RotateCcw" [size]="16"></lucide-angular> Reabrir
              </button>
              <button
                (click)="confirmDelete(task.id, task.title)"
                class="btn-action btn-delete"
                title="Eliminar"
                aria-label="Eliminar tarea"
              >
                <lucide-angular [img]="icons.Trash2" [size]="16"></lucide-angular>
              </button>
            </div>

            <button (click)="toggleDetails(task.id)" class="btn-details">
              @if (expandedTaskId === task.id) {<lucide-angular [img]="icons.ChevronUp" [size]="14"></lucide-angular> Ocultar detalles} @else {<lucide-angular [img]="icons.ChevronDown" [size]="14"></lucide-angular> Ver más detalles}
            </button>

            <div *ngIf="expandedTaskId === task.id" class="task-details">
              <div class="detail-grid">
                <div class="detail-item">
                  <span class="detail-label"><lucide-angular [img]="icons.Calendar" [size]="14"></lucide-angular> Creado</span>
                  <span class="detail-value">{{ formatDate(task.createdAt) }}</span>
                </div>
                <div *ngIf="task.completedAt" class="detail-item">
                  <span class="detail-label"><lucide-angular [img]="icons.CalendarCheck" [size]="14"></lucide-angular> Completado</span>
                  <span class="detail-value">{{ formatDate(task.completedAt) }}</span>
                </div>
                <div *ngIf="task.dueDate" class="detail-item">
                  <span class="detail-label"><lucide-angular [img]="icons.AlarmClock" [size]="14"></lucide-angular> Fecha límite</span>
                  <span class="detail-value" [class.overdue]="isOverdue(task)">{{
                    formatDate(task.dueDate)
                  }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label"><lucide-angular [img]="icons.ChartColumn" [size]="14"></lucide-angular> Estado</span>
                  <span class="detail-value">{{ getStatusLabel(task.status) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div *ngIf="filteredTasks.length === 0 && !loading" class="empty-state">
          <div class="empty-icon"><lucide-angular [img]="icons.Inbox" [size]="56"></lucide-angular></div>
          <h3>No hay tareas</h3>
          <p>¡Crea una nueva tarea para comenzar!</p>
        </div>
      </div>

      <div *ngIf="showDeleteConfirm" class="modal-overlay">
        <div class="modal-content" role="alertdialog" aria-modal="true" aria-labelledby="delete-title">
          <div class="modal-icon"><lucide-angular [img]="icons.Trash2" [size]="40"></lucide-angular></div>
          <h3 id="delete-title">Confirmar eliminación</h3>
          <p>
            ¿Estás seguro de eliminar "<strong>{{ deleteTaskTitle }}</strong
            >"?
          </p>
          <p class="warning"><lucide-angular [img]="icons.TriangleAlert" [size]="16"></lucide-angular> Esta acción no se puede deshacer.</p>
          <div class="modal-actions">
            <button (click)="deleteTask()" class="btn-danger">Eliminar</button>
            <button #cancelDeleteBtn (click)="cancelDelete()" class="btn-cancel-modal">Cancelar</button>
          </div>
        </div>
      </div>

      <div *ngIf="showLogout" class="modal-overlay">
        <div class="modal-content modal-logout" role="alertdialog" aria-modal="true" aria-labelledby="logout-title"
             aria-describedby="logout-desc" (keydown.escape)="closeLogout()">
          <div class="modal-icon icon-info"><lucide-angular [img]="icons.LogOut" [size]="36"></lucide-angular></div>
          <h3 id="logout-title">¿Cerrar sesión?</h3>
          <p id="logout-desc">Saldrás de tu cuenta solo en este dispositivo. En los demás seguirás conectado.</p>
          <div class="modal-actions">
            <button (click)="confirmLogout()" class="btn-confirm">Cerrar sesión</button>
            <button #cancelLogoutBtn (click)="closeLogout()" class="btn-cancel-modal">Cancelar</button>
          </div>
        </div>
      </div>

      <div *ngIf="showLogoutAll" class="modal-overlay">
        <div class="modal-content modal-logout-all" role="alertdialog" aria-modal="true" aria-labelledby="logout-all-title"
             aria-describedby="logout-all-desc" (keydown.escape)="closeLogoutAll()">
          <div class="modal-icon icon-danger"><lucide-angular [img]="icons.MonitorSmartphone" [size]="36"></lucide-angular></div>
          <h3 id="logout-all-title">Cerrar sesión en todos los dispositivos</h3>
          <p id="logout-all-desc">Se cerrará tu sesión aquí y en cualquier otro dispositivo donde hayas iniciado sesión.</p>
          <p class="warning"><lucide-angular [img]="icons.TriangleAlert" [size]="16"></lucide-angular> Tendrás que iniciar sesión de nuevo en cada uno.</p>
          <p *ngIf="session.logoutAllError()" class="warning" role="alert">{{ session.logoutAllError() }}</p>
          <div class="modal-actions">
            <button (click)="session.logoutAll()" [disabled]="session.loggingOutAll()" class="btn-danger">
              {{ session.loggingOutAll() ? 'Cerrando…' : 'Cerrar en todos' }}
            </button>
            <button #cancelLogoutAllBtn (click)="closeLogoutAll()" class="btn-cancel-modal">Cancelar</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        --primary: #667eea;
        --primary-dark: #5568d3;
        --secondary: #764ba2;
        --success: #27ae60;
        --warning: #f39c12;
        --danger: #e74c3c;
        --info: #3498db;
        --grey: #95a5a6;
        --dark: #2c3e50;
        --light: #ecf0f1;
        /* Variantes oscuras: texto blanco y badges con contraste AA */
        --info-d: #2b7bb9;
        --success-d: #1a7a43;
        --warning-d: #946200;
        --grey-d: #5f6b7a;
        --danger-d: #c0392b;
        --bg: #f5f7fa;
        --card-bg: #ffffff;
        display: block;
      }
      .tasks-container {
        padding: 1.5rem;
        max-width: 1200px;
        margin: 0 auto;
        background: var(--bg);
        min-height: 100vh;
        padding-bottom: 4.5rem; /* el chip de sesión es fijo y taparía lo último */
      }
      .app-header {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;
        background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
        padding: 1.25rem 1.5rem;
        border-radius: 12px;
        color: white;
      }
      .app-header h1 {
        margin: 0;
        font-size: 1.5rem;
      }
      .header-actions {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
      }
      .btn-logout {
        background: rgba(255, 255, 255, 0.2);
        border: 1px solid rgba(255, 255, 255, 0.3);
        color: white;
        padding: 0.5rem 1rem;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.2s;
      }
      .btn-logout:hover {
        background: rgba(255, 255, 255, 0.3);
      }
      @media (max-width: 600px) {
        .header-actions {
          width: 100%;
        }
        .header-actions .btn-logout {
          flex: 1 1 auto;
          text-align: center;
        }
      }
      .stats-section {
        background: var(--card-bg);
        border-radius: 12px;
        padding: 1.5rem;
        margin-bottom: 1.5rem;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      }
      .stats-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
      }
      .stats-header h2 {
        margin: 0;
        color: var(--dark);
        font-size: 1.1rem;
      }
      .completion-badge {
        background: linear-gradient(135deg, var(--success) 0%, #2ecc71 100%);
        color: white;
        padding: 0.25rem 0.75rem;
        border-radius: 20px;
        font-size: 0.85rem;
        font-weight: 500;
      }
      .stats-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
        gap: 0.75rem;
        margin-bottom: 1rem;
      }
      .stat-card {
        --c: var(--primary-dark);
        display: grid;
        grid-template-areas: 'icon' 'value' 'label';
        justify-items: center;
        row-gap: 0.2rem;
        background: var(--bg);
        padding: 1rem 0.5rem;
        border: 1px solid #e6eaf0;
        border-radius: 12px;
        text-align: center;
        transition: transform 0.2s, box-shadow 0.2s;
      }
      .stat-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(16, 24, 40, 0.08);
      }
      .stat-card .stat-icon {
        grid-area: icon;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 2.5rem;
        height: 2.5rem;
        border-radius: 50%;
        color: var(--c);
        background: color-mix(in srgb, var(--c) 14%, white);
      }
      .stat-card .stat-value {
        grid-area: value;
        font-size: 1.6rem;
        font-weight: 700;
        line-height: 1.1;
        color: var(--dark);
      }
      .stat-card .stat-label {
        grid-area: label;
        font-size: 0.78rem;
        color: var(--grey-d);
      }
      .stat-card.total {
        --c: var(--primary-dark);
      }
      .stat-card.pending {
        --c: var(--warning-d);
      }
      .stat-card.in-progress {
        --c: var(--info-d);
      }
      .stat-card.completed {
        --c: var(--success-d);
      }
      .stat-card.cancelled {
        --c: var(--grey-d);
      }
      .stat-card.overdue {
        --c: var(--danger-d);
      }
      @media (max-width: 600px) {
        .stats-grid {
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 0.5rem;
        }
        .stat-card {
          padding: 0.65rem 0.25rem;
        }
        .stat-card .stat-icon {
          width: 2.1rem;
          height: 2.1rem;
        }
        .stat-card .stat-label {
          font-size: 0.7rem;
        }
      }
      .progress-container {
        margin-top: 0.5rem;
      }
      .progress-bar {
        height: 8px;
        background: var(--light);
        border-radius: 4px;
        overflow: hidden;
      }
      .progress-fill {
        height: 100%;
        background: linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%);
        border-radius: 4px;
        transition: width 0.5s ease;
      }
      .controls-section {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
        flex-wrap: wrap;
        gap: 1rem;
      }
      .filters-section {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        flex-wrap: wrap;
      }
      .filter-label {
        font-weight: 500;
        color: var(--dark);
      }
      .filter-buttons {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
      }
      .filter-btn {
        padding: 0.4rem 0.8rem;
        background: var(--card-bg);
        border: 1px solid #e0e0e0;
        border-radius: 20px;
        cursor: pointer;
        font-size: 0.8rem;
        color: var(--grey);
        transition: all 0.2s;
      }
      .filter-btn:hover {
        border-color: var(--primary);
        color: var(--primary);
      }
      .filter-btn.active {
        background: var(--primary);
        color: white;
        border-color: var(--primary);
      }
      .btn-create {
        background: linear-gradient(135deg, var(--success) 0%, #2ecc71 100%);
        color: white;
        border: none;
        padding: 0.6rem 1.2rem;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 500;
        transition: all 0.2s;
        box-shadow: 0 2px 8px rgba(39, 174, 96, 0.3);
      }
      .btn-create:hover {
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(39, 174, 96, 0.4);
      }
      .form-card {
        background: var(--card-bg);
        border-radius: 12px;
        padding: 1.5rem;
        margin-bottom: 1.5rem;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        animation: slideDown 0.3s ease;
      }
      @keyframes slideDown {
        from {
          opacity: 0;
          transform: translateY(-10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      .form-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
      }
      .form-header h3 {
        margin: 0;
        color: var(--dark);
      }
      .btn-close {
        background: none;
        border: none;
        font-size: 1.25rem;
        cursor: pointer;
        color: var(--grey);
      }
      .form-row {
        margin-bottom: 1rem;
      }
      .form-group {
        margin-bottom: 0.75rem;
      }
      .form-group label {
        display: block;
        margin-bottom: 0.35rem;
        color: var(--dark);
        font-weight: 500;
        font-size: 0.9rem;
      }
      .form-input {
        width: 100%;
        padding: 0.6rem 0.75rem;
        border: 1px solid #e0e0e0;
        border-radius: 8px;
        font-size: 0.95rem;
        transition: border-color 0.2s;
        box-sizing: border-box;
      }
      .form-input:focus {
        outline: none;
        border-color: var(--primary);
        box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
      }
      .form-error {
        color: var(--danger);
        font-size: 0.85rem;
        margin-top: 0.5rem;
      }
      .form-actions {
        display: flex;
        gap: 0.75rem;
        margin-top: 1rem;
      }
      .btn-primary {
        background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
        color: white;
        border: none;
        padding: 0.6rem 1.25rem;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 500;
        transition: all 0.2s;
      }
      .btn-primary:hover {
        opacity: 0.9;
      }
      .btn-primary:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
      .btn-secondary {
        background: var(--light);
        color: var(--dark);
        border: 1px solid #d0d0d0;
        padding: 0.6rem 1.25rem;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.2s;
      }
      .btn-secondary:hover {
        background: #dfe4ea;
      }
      .loading-state {
        text-align: center;
        padding: 3rem;
        color: var(--grey);
      }
      .spinner {
        width: 40px;
        height: 40px;
        border: 3px solid var(--light);
        border-top-color: var(--primary);
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin: 0 auto 1rem;
      }
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
      .error-banner {
        background: #fee;
        color: var(--danger);
        padding: 1rem;
        border-radius: 8px;
        margin-bottom: 1rem;
        border-left: 4px solid var(--danger);
      }
      .tasks-list {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }
      .task-card {
        background: var(--card-bg);
        border-radius: 14px;
        padding: 1.25rem 1.25rem 1rem;
        border: 1px solid #edf0f4;
        border-left: 4px solid var(--primary);
        box-shadow: 0 1px 3px rgba(16, 24, 40, 0.06);
        transition: box-shadow 0.2s, transform 0.2s;
      }
      .task-card:hover {
        box-shadow: 0 6px 18px rgba(16, 24, 40, 0.1);
        transform: translateY(-1px);
      }
      .task-card.completed {
        border-left-color: var(--success);
      }
      .task-card.cancelled {
        border-left-color: var(--grey);
      }
      .task-card.completed .task-title {
        color: var(--grey-d);
        text-decoration: line-through;
      }
      .task-card.cancelled .task-title {
        color: var(--grey-d);
      }
      .task-content {
        animation: fadeIn 0.3s ease;
      }
      @keyframes fadeIn {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      .task-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 0.75rem;
      }
      .task-title-section {
        flex: 1;
      }
      .status-badge {
        display: inline-block;
        padding: 0.2rem 0.6rem;
        border-radius: 12px;
        font-size: 0.7rem;
        font-weight: 600;
        text-transform: uppercase;
        margin-bottom: 0.35rem;
      }
      .status-pending {
        background: #fef5e7;
        color: var(--warning-d);
      }
      .status-in_progress {
        background: #ebf5fb;
        color: #1f6391;
      }
      .status-completed {
        background: #e8f8f0;
        color: var(--success-d);
      }
      .status-cancelled {
        background: #f4f4f4;
        color: var(--grey-d);
      }
      .task-title {
        margin: 0;
        color: var(--dark);
        font-size: 1.1rem;
        font-weight: 650;
        line-height: 1.3;
        overflow-wrap: anywhere;
      }
      .task-actions-header {
        display: flex;
        gap: 0.5rem;
      }
      .btn-icon {
        background: none;
        border: none;
        cursor: pointer;
        font-size: 1.1rem;
        padding: 0.4rem;
        border-radius: 8px;
        color: var(--grey-d);
        transition: background 0.2s, color 0.2s;
      }
      .btn-icon:hover {
        background: var(--bg);
        color: var(--dark);
      }
      .task-description {
        color: #4b5563;
        margin: 0 0 0.75rem 0;
        font-size: 0.95rem;
        line-height: 1.55;
        overflow-wrap: anywhere;
      }
      .task-meta {
        display: flex;
        gap: 1rem;
        flex-wrap: wrap;
        margin-bottom: 0.75rem;
      }
      .meta-item {
        display: flex;
        align-items: center;
        gap: 0.4rem;
        color: var(--grey-d);
        background: var(--bg);
        padding: 0.2rem 0.65rem;
        border-radius: 999px;
        font-size: 0.82rem;
      }
      .meta-item.overdue {
        color: var(--danger-d);
        background: #fdecea;
      }
      .overdue-badge {
        background: var(--danger-d);
        color: white;
        padding: 0.1rem 0.45rem;
        border-radius: 10px;
        font-size: 0.7rem;
      }
      .days-badge {
        background: var(--success-d);
        color: white;
        padding: 0.1rem 0.45rem;
        border-radius: 10px;
        font-size: 0.7rem;
      }
      .task-actions {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
        margin-bottom: 0.75rem;
      }
      .btn-action {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        min-height: 2.25rem;
        padding: 0.4rem 0.85rem;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        font-size: 0.85rem;
        color: white;
        transition: opacity 0.2s, transform 0.2s;
      }
      .btn-action:hover {
        opacity: 0.9;
        transform: scale(1.02);
      }
      .btn-start {
        background: var(--info-d);
      }
      .btn-complete {
        background: var(--success-d);
      }
      .btn-cancel-action {
        background: var(--grey-d);
      }
      .btn-reopen {
        background: var(--warning-d);
      }
      .btn-delete {
        background: var(--danger-d);
        margin-left: auto;
      }
      @media (max-width: 600px) {
        .task-card {
          padding: 1rem;
        }
        .btn-action {
          flex: 1 1 auto;
          justify-content: center;
        }
        .btn-delete {
          flex: 0 0 auto;
        }
      }
      .btn-details {
        background: none;
        border: none;
        color: var(--primary-dark);
        cursor: pointer;
        font-size: 0.85rem;
        text-decoration: underline;
        padding: 0.25rem 0;
      }
      .task-details {
        background: #f8f9fa;
        padding: 1rem;
        border-radius: 8px;
        margin-top: 0.75rem;
        animation: slideDown 0.3s ease;
      }
      .detail-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 0.75rem;
      }
      .detail-item {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }
      .detail-label {
        font-size: 0.75rem;
        color: var(--grey-d);
      }
      .detail-value {
        font-size: 0.9rem;
        color: var(--dark);
        font-weight: 500;
      }
      .detail-value.overdue {
        color: var(--danger);
      }
      .edit-form {
        animation: slideDown 0.3s ease;
      }
      .empty-state {
        text-align: center;
        padding: 3rem 1rem;
        color: var(--grey);
      }
      .empty-icon {
        font-size: 4rem;
        margin-bottom: 1rem;
      }
      .empty-state h3 {
        color: var(--dark);
        margin: 0 0 0.5rem 0;
      }
      .empty-state p {
        margin: 0;
      }
      .modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
        backdrop-filter: blur(4px);
      }
      .modal-content {
        background: white;
        padding: 2rem;
        border-radius: 16px;
        max-width: 400px;
        width: 90%;
        text-align: center;
        animation: scaleIn 0.3s ease;
      }
      @keyframes scaleIn {
        from {
          opacity: 0;
          transform: scale(0.9);
        }
        to {
          opacity: 1;
          transform: scale(1);
        }
      }
      .modal-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 4.5rem;
        height: 4.5rem;
        border-radius: 50%;
        margin-bottom: 1rem;
      }
      .modal-icon.icon-info {
        background: #eef0fd;
        color: var(--primary-dark);
      }
      .modal-icon.icon-danger {
        background: #fdecea;
        color: var(--danger-d);
      }
      .modal-logout {
        border-top: 6px solid var(--primary);
      }
      .modal-logout-all {
        border-top: 6px solid var(--danger-d);
      }
      .btn-confirm {
        background: var(--primary-dark);
        color: white;
        border: none;
        padding: 0.75rem 1.5rem;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 500;
      }
      .welcome-banner {
        display: flex;
        align-items: center;
        gap: 1rem;
        margin-bottom: 1.5rem;
        padding: 1rem 1.25rem;
        background: #eef0fd;
        border: 1px solid #dfe3fb;
        border-radius: 14px;
      }
      .welcome-avatar {
        flex: 0 0 auto;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 3.25rem;
        height: 3.25rem;
        border-radius: 50%;
        background: var(--primary-dark);
        color: white;
        font-weight: 700;
        font-size: 1.1rem;
      }
      .welcome-text {
        min-width: 0;
      }
      .welcome-text h2 {
        margin: 0;
        font-size: 1.2rem;
        color: var(--dark);
        overflow-wrap: anywhere;
      }
      .welcome-meta {
        margin: 0.15rem 0 0 0;
        font-size: 0.85rem;
        color: var(--grey-d);
        overflow-wrap: anywhere;
      }
      .welcome-meta span + span::before {
        content: ' · ';
      }
      .welcome-summary {
        margin: 0.4rem 0 0 0;
        font-size: 0.9rem;
        color: var(--dark);
      }
      .modal-content h3 {
        margin: 0 0 0.75rem 0;
        color: var(--dark);
      }
      .modal-content p {
        color: #666;
        margin: 0 0 0.5rem 0;
      }
      .modal-content .warning {
        color: var(--danger-d);
        font-size: 0.85rem;
      }
      .modal-actions {
        display: flex;
        gap: 1rem;
        margin-top: 1.5rem;
        justify-content: center;
      }
      .btn-danger {
        background: var(--danger-d);
        color: white;
        border: none;
        padding: 0.75rem 1.5rem;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 500;
      }
      .btn-cancel-modal {
        background: var(--light);
        color: var(--dark);
        border: 1px solid #d0d0d0;
        padding: 0.75rem 1.5rem;
        border-radius: 8px;
        cursor: pointer;
      }

      textarea.form-input {
        resize: vertical;
      }
      @media (max-width: 600px) {
        .tasks-container {
          padding: 1rem;
        }
        .form-card {
          padding: 1rem;
        }
        .form-actions {
          flex-direction: column;
        }
        .form-actions .btn-primary,
        .form-actions .btn-secondary {
          width: 100%;
          min-height: 2.75rem;
        }
      }
    `,
  ],
})
export class TasksComponent implements OnInit {
  protected readonly icons = ICONS;

  private taskService = inject(TaskService);
  private cdr = inject(ChangeDetectorRef);
  protected readonly session = inject(SessionService);
  private cancelDeleteBtn = viewChild<ElementRef<HTMLButtonElement>>('cancelDeleteBtn');
  private cancelLogoutAllBtn = viewChild<ElementRef<HTMLButtonElement>>('cancelLogoutAllBtn');
  private cancelLogoutBtn = viewChild<ElementRef<HTMLButtonElement>>('cancelLogoutBtn');
  showLogoutAll = false;
  showLogout = false;

  constructor() {
    // Foco inicial en Cancelar al abrir el modal de eliminación (opción segura).
    effect(() => this.cancelDeleteBtn()?.nativeElement.focus());
    effect(() => this.cancelLogoutAllBtn()?.nativeElement.focus());
    effect(() => this.cancelLogoutBtn()?.nativeElement.focus());
  }

  tasks: Task[] = [];
  stats: TaskStats | null = null;
  loading = false;
  error = '';

  showCreateForm = false;
  creating = false;
  createError = '';
  newTask: CreateTaskRequest = { title: '', description: '', dueDate: '' };

  editingTaskId: number | null = null;
  editTask: UpdateTaskRequest = { title: '', description: '', dueDate: '' };
  saving = false;
  editError = '';

  expandedTaskId: number | null = null;

  showDeleteConfirm = false;
  deleteTaskId: number | null = null;
  deleteTaskTitle = '';

  statusFilter: 'ALL' | 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' = 'ALL';
  filteredTasks: Task[] = [];

  ngOnInit() {
    this.loadTasks();
    this.loadStats();
  }

  loadTasks() {
    this.loading = true;
    this.taskService.getTasks().subscribe({
      next: (data) => {
        this.tasks = data;
        this.applyFilter();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = 'Error al cargar tareas: ' + (err.error?.message || err.message);
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  loadStats() {
    this.taskService.getStats().subscribe({
      next: (data) => {
        this.stats = data;
        this.cdr.detectChanges();
      },
      error: () => {},
    });
  }

  createTask() {
    if (!this.newTask.title.trim()) {
      this.createError = 'El título es requerido';
      this.cdr.detectChanges();
      return;
    }
    this.creating = true;
    this.createError = '';
    this.taskService.createTask(this.newTask).subscribe({
      next: (task) => {
        this.tasks.unshift(task);
        this.applyFilter();
        this.creating = false;
        this.showCreateForm = false;
        this.newTask = { title: '', description: '', dueDate: '' };
        this.loadStats();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.creating = false;
        this.createError = 'Error al crear tarea: ' + (err.error?.message || err.message);
        this.cdr.detectChanges();
      },
    });
  }

  cancelCreate() {
    this.showCreateForm = false;
    this.newTask = { title: '', description: '', dueDate: '' };
    this.createError = '';
  }

  startEdit(task: Task) {
    this.editingTaskId = task.id;
    this.editTask = {
      title: task.title,
      description: task.description || '',
      dueDate: task.dueDate ? task.dueDate.slice(0, 16) : '',
    };
    this.editError = '';
  }

  saveEdit(taskId: number) {
    if (!this.editTask.title?.trim()) {
      this.editError = 'El título es requerido';
      this.cdr.detectChanges();
      return;
    }
    this.saving = true;
    this.editError = '';
    this.taskService.updateTask(taskId, this.editTask).subscribe({
      next: (updatedTask) => {
        const index = this.tasks.findIndex((t) => t.id === taskId);
        if (index !== -1) this.tasks[index] = updatedTask;
        this.applyFilter();
        this.saving = false;
        this.editingTaskId = null;
        this.loadStats();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.saving = false;
        this.editError = 'Error al guardar: ' + (err.error?.message || err.message);
        this.cdr.detectChanges();
      },
    });
  }

  cancelEdit() {
    this.editingTaskId = null;
    this.editTask = { title: '', description: '', dueDate: '' };
    this.editError = '';
  }

  changeStatus(taskId: number, status: string) {
    this.taskService.changeStatus(taskId, status).subscribe({
      next: (updatedTask) => {
        const index = this.tasks.findIndex((t) => t.id === taskId);
        if (index !== -1) this.tasks[index] = updatedTask;
        this.applyFilter();
        this.loadStats();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = 'Error al cambiar estado: ' + (err.error?.message || err.message);
        this.cdr.detectChanges();
      },
    });
  }

  confirmDelete(taskId: number, title: string) {
    this.deleteTaskId = taskId;
    this.deleteTaskTitle = title;
    this.showDeleteConfirm = true;
  }

  deleteTask() {
    if (!this.deleteTaskId) return;
    this.taskService.deleteTask(this.deleteTaskId).subscribe({
      next: () => {
        this.tasks = this.tasks.filter((t) => t.id !== this.deleteTaskId);
        this.applyFilter();
        this.showDeleteConfirm = false;
        this.deleteTaskId = null;
        this.deleteTaskTitle = '';
        this.loadStats();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = 'Error al eliminar: ' + (err.error?.message || err.message);
        this.showDeleteConfirm = false;
        this.cdr.detectChanges();
      },
    });
  }

  cancelDelete() {
    this.showDeleteConfirm = false;
    this.deleteTaskId = null;
    this.deleteTaskTitle = '';
  }

  toggleDetails(taskId: number) {
    this.expandedTaskId = this.expandedTaskId === taskId ? null : taskId;
  }

  getDaysRemaining(task: Task): number {
    if (!task.dueDate || task.status === 'COMPLETED') return 0;
    const dueDate = new Date(task.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dueDate.setHours(0, 0, 0, 0);
    return Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  }

  isOverdue(task: Task): boolean {
    if (!task.dueDate || task.status === 'COMPLETED') return false;
    return this.getDaysRemaining(task) < 0;
  }

  filterByStatus(status: 'ALL' | 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED') {
    this.statusFilter = status;
    this.applyFilter();
  }

  applyFilter() {
    this.filteredTasks =
      this.statusFilter === 'ALL'
        ? [...this.tasks]
        : this.tasks.filter((t) => t.status === this.statusFilter);
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      PENDING: 'Pendiente',
      IN_PROGRESS: 'En Progreso',
      COMPLETED: 'Completada',
      CANCELLED: 'Cancelada',
    };
    return labels[status] || status;
  }

  /** Datos del banner de bienvenida (se guardan al iniciar sesión). */
  userName = localStorage.getItem('userFullName') ?? '';
  userEmail = localStorage.getItem('userEmail') ?? '';
  today = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

  get initials(): string {
    const parts = (this.userName || this.userEmail).trim().split(/\s+/).filter(Boolean);
    return ((parts[0]?.[0] ?? '?') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  }

  get summary(): string {
    const s = this.stats;
    if (!s || s.total === 0) return 'Aún no tienes tareas. ¡Crea la primera!';
    const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
    const parts = [plural(s.pending, 'pendiente', 'pendientes'), plural(s.inProgress, 'en progreso', 'en progreso')];
    if (s.overdue > 0) parts.push(plural(s.overdue, 'vencida', 'vencidas'));
    return `Tienes ${parts.join(', ')}.`;
  }

  openLogout() {
    this.showLogout = true;
  }

  closeLogout() {
    this.showLogout = false;
  }

  confirmLogout() {
    this.showLogout = false;
    this.logout();
  }

  openLogoutAll() {
    this.session.logoutAllError.set('');
    this.showLogoutAll = true;
  }

  closeLogoutAll() {
    if (!this.session.loggingOutAll()) this.showLogoutAll = false;
  }

  logout() {
    this.session.logout(); // revoca el JWT en el servidor, limpia la sesión y vuelve al login
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
