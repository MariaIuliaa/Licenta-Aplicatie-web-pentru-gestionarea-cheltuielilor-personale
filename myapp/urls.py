from django.urls import path
from . import views
from rest_framework.authtoken.views import obtain_auth_token

urlpatterns = [
    path('register', views.CreateUserView.as_view(), name='api_register'),
    path('login', obtain_auth_token, name='api_login'),
    path('logout', views.user_logout, name='api_logout'),
    
    path('mydashboard', views.mydashboard, name='api_mydashboard'),
    path('add_expense', views.add_expense, name='api_add_expense'),
    path('expenses', views.mydashboard, name='api_expenses'),
    path('expenses/<int:expense_id>/update', views.update_expense, name='update_expense'),
    path('expenses/<int:expense_id>/delete', views.delete_expense, name='delete_expense'),
    path('expense_stats', views.expense_stats, name='api_expense_stats'),
    path('user_details', views.get_user_details, name='api_user_details'),
    path('notifications', views.get_notifications, name='api_notifications'),
    path('unread_notifications', views.get_unread_notifications_count, name='api_unread_notifications'),
    path('mark_notifications_read', views.mark_notifications_read, name='api_mark_notifications_read'),
    path('monthly_budget', views.monthly_budget_view, name='api_monthly_budget'),
    path('financial_goals', views.financial_goals, name='api_financial_goals'),
    path('update_goal_progress', views.update_goal_progress, name='api_update_goal_progress'),
    path('monthly_savings', views.monthly_savings_view, name='api_monthly_savings'),
    path('financial_goals/<int:goal_id>/update', views.update_goal, name='api_update_goal'),
    path('financial_goals/<int:goal_id>/delete', views.delete_goal, name='api_delete_goal'),
    path('notify_goal_completion', views.send_goal_notifications, name='api_notify_goal_completion'),
    path('notifications/<int:notification_id>/delete', views.delete_notification, name='api_delete_notification'),


]
