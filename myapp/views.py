from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.authtoken.models import Token
from rest_framework.views import APIView
from .serializers import UserSerializer, ExpenseSerializer, UserProfileSerializer, NotificationSerializer, BudgetSerializer, MonthlyBudgetSerializer, FinancialGoalSerializer
from .models import Expense, Notification, Budget, MonthlyBudget, FinancialGoal
from django.contrib.auth import authenticate
from django.http import HttpResponse
from django.db.models import Sum
from datetime import datetime
from django.utils.timezone import now
from decimal import Decimal
from .models import Notification 

class CreateUserView(generics.CreateAPIView):
    serializer_class = UserSerializer
    permission_classes = (permissions.AllowAny,)

class UserLoginView(APIView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request, *args, **kwargs):
        username = request.data.get('username')
        password = request.data.get('password')
        if username is None or password is None:
            return Response({'error': 'Please provide both username and password'}, status=status.HTTP_400_BAD_REQUEST)

        user = authenticate(request, username=username, password=password)
        if not user:
            return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)
        
        token, _ = Token.objects.get_or_create(user=user)
        return Response({'token': token.key}, status=status.HTTP_200_OK)

@api_view(['POST'])
@permission_classes((permissions.IsAuthenticated,))
def user_logout(request):
    request.user.auth_token.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)

@api_view(['GET'])
@permission_classes((permissions.IsAuthenticated,))
def mydashboard(request):
    expenses = Expense.objects.filter(user=request.user)
    serializer = ExpenseSerializer(expenses, many=True)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes((permissions.IsAuthenticated,))
def add_expense(request):
    serializer = ExpenseSerializer(data=request.data, context={'request': request})
    if serializer.is_valid():
        serializer.save(user=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['PUT'])
@permission_classes((permissions.IsAuthenticated,))
def update_expense(request, expense_id):
    try:
        expense = Expense.objects.get(pk=expense_id, user=request.user)
        serializer = ExpenseSerializer(expense, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    except Expense.DoesNotExist:
        return Response({'message': 'Expense not found'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['DELETE'])
@permission_classes((permissions.IsAuthenticated,))
def delete_expense(request, expense_id):
    try:
        expense = Expense.objects.get(pk=expense_id, user=request.user)
        expense.delete()
        return Response({'message': 'Expense deleted successfully'}, status=status.HTTP_204_NO_CONTENT)
    except Expense.DoesNotExist:
        return Response({'message': 'Expense not found'}, status=status.HTTP_404_NOT_FOUND)


# @api_view(['GET'])
# @permission_classes((permissions.IsAuthenticated,))
# def expense_stats(request):
#     expenses = Expense.objects.filter(user=request.user)
#     stats = expenses.values('category').annotate(total=Sum('amount')).order_by('-total')
#     return Response(stats)
# from datetime import datetime

@api_view(['GET'])
@permission_classes((permissions.IsAuthenticated,))
def expense_stats(request):
    month_year = request.query_params.get('month') 
    if month_year:
        year, month = map(int, month_year.split('-'))
        start_date = datetime(year, month, 1)
        end_date = datetime(year, month + 1, 1) if month < 12 else datetime(year + 1, 1, 1)
        expenses = Expense.objects.filter(user=request.user, date__range=(start_date, end_date))
    else:
        expenses = Expense.objects.filter(user=request.user)
        
    stats = expenses.values('category').annotate(total=Sum('amount')).order_by('-total')
    return Response(stats)



@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def get_user_details(request):
    user = request.user
    serializer = UserProfileSerializer(user)
    return Response(serializer.data)


@api_view(['GET', 'POST'])
@permission_classes([permissions.IsAuthenticated])
def get_notifications(request):
    if request.method == 'GET':
        notifications = Notification.objects.filter(user=request.user).order_by('-created_at')
        serializer = NotificationSerializer(notifications, many=True)
        return Response(serializer.data)
    elif request.method == 'POST':
        serializer = NotificationSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def create_notification(request):
    serializer = NotificationSerializer(data=request.data, user=request.user)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@permission_classes([permissions.IsAuthenticated])
def delete_notification(request, notification_id):
    try:
        notification = Notification.objects.get(id=notification_id, user=request.user)
        notification.delete()
        return Response({'message': 'Notificare ștearsă cu succes.'}, status=status.HTTP_204_NO_CONTENT)
    except Notification.DoesNotExist:
        return Response({'error': 'Notificarea nu a fost găsită.'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def get_unread_notifications_count(request):
    count = Notification.objects.filter(user=request.user, is_read=False).count()
    return Response({"unread_count": count})

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def mark_notifications_read(request):
    notifications = Notification.objects.filter(user=request.user, is_read=False)
    notifications.update(is_read=True)
    return Response({'message': 'Notifications marked as read'}, status=status.HTTP_200_OK)
from django.db.models import Q

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def send_goal_notifications(request):
    user = request.user

    completed_goals = FinancialGoal.objects.filter(user=user, completed=True)

    for goal in completed_goals:
        exists = Notification.objects.filter(
            user=user
        ).filter(
            Q(message__icontains=goal.name) & Q(message__icontains="a fost finalizat")
        ).exists()

        if not exists:
            Notification.objects.create(
                user=user,
                message=f"Obiectivul „{goal.name}” a fost finalizat! 🎉",
                is_read=False
            )

    return Response({'message': 'Notificări trimise pentru obiectivele finalizate.'})


@api_view(['POST', 'GET'])
@permission_classes([permissions.IsAuthenticated])
#buget vechi
def manage_budget(request):
    if request.method == 'POST':
        serializer = BudgetSerializer(data=request.data)
        if serializer.is_valid():
            budget, created = Budget.objects.update_or_create(
                user=request.user,
                defaults={'amount': serializer.validated_data['amount']}
            )
            return Response({'message': 'Budget updated successfully.', 'budget': serializer.data}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    elif request.method == 'GET':
        budget = Budget.objects.filter(user=request.user).first()
        if budget:
            serializer = BudgetSerializer(budget)
            return Response(serializer.data)
        return Response({'message': 'No budget set.'}, status=status.HTTP_404_NOT_FOUND)
    
    
    
@api_view(['GET', 'POST'])
@permission_classes([permissions.IsAuthenticated])
def monthly_budget_view(request):
    if request.method == 'POST':
        serializer = MonthlyBudgetSerializer(data=request.data)
        if serializer.is_valid():
            month = serializer.validated_data['month']
            year = serializer.validated_data['year']
            amount = serializer.validated_data['amount']

            budget, created = MonthlyBudget.objects.update_or_create(
                user=request.user,
                month=month,
                year=year,
                defaults={'amount': amount}
            )

            return Response({'message': 'Buget salvat.', 'amount': str(budget.amount)})

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'GET':
        now = datetime.now()
        month = int(request.GET.get('month', now.month))
        year = int(request.GET.get('year', now.year))

        budget = MonthlyBudget.objects.filter(user=request.user, month=month, year=year).first()
        if budget:
            serializer = MonthlyBudgetSerializer(budget)
            return Response(serializer.data, status=status.HTTP_200_OK)

        return Response({
           'message': 'Nu există buget pentru această lună.',
           'amount': None,
           'month': month,
           'year': year,
           'budget_set': False
        }, status=status.HTTP_200_OK)



@api_view(['GET', 'POST'])
@permission_classes([permissions.IsAuthenticated])
def financial_goals(request):
    if request.method == 'GET':
        goals = FinancialGoal.objects.filter(user=request.user)
        serializer = FinancialGoalSerializer(goals, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':
        serializer = FinancialGoalSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            print(request.data)
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)
    
    
@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def update_goal_progress(request):
    user = request.user
    all_goals = FinancialGoal.objects.filter(user=user).order_by('id')

    total_savings = Decimal('0.00')
    for month in range(1, 13):
        budget = MonthlyBudget.objects.filter(user=user, month=month, year=datetime.now().year).first()
        if not budget:
            continue

        expenses = Expense.objects.filter(user=user, date__month=month, date__year=datetime.now().year)
        total_expenses = sum(Decimal(str(e.amount)) for e in expenses)
        difference = Decimal(str(budget.amount)) - total_expenses

        if difference > 0:
            total_savings += difference

    remaining_savings = total_savings

    for goal in all_goals:
        goal.current_progress = Decimal('0.00')
        goal.completed = False
        goal.save()

    for goal in all_goals:
        target = Decimal(str(goal.target_amount))
        if remaining_savings <= 0:
            break

        if remaining_savings >= target:
            goal.current_progress = target
            goal.completed = True
            remaining_savings -= target
        else:
            goal.current_progress = remaining_savings
            goal.completed = False
            remaining_savings = Decimal('0.00')

        goal.save()

    return Response({
        'message': 'Progres recalculat complet.',
        'total_savings': float(total_savings),
        'remaining_savings': float(remaining_savings)
    })



@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def monthly_savings_view(request):
    user = request.user
    savings_data = []

    budgets = MonthlyBudget.objects.filter(user=user).order_by('year', 'month')

    for budget in budgets:
        year = budget.year
        month = budget.month

        expenses = Expense.objects.filter(
            user=user,
            date__year=year,
            date__month=month
        ).aggregate(total=Sum('amount'))

        total_expenses = expenses['total'] or 0
        difference = float(budget.amount) - float(total_expenses)

        savings_data.append({
            'month': month,
            'year': year,
            'budget': float(budget.amount),
            'expenses': float(total_expenses),
            'savings': round(difference, 2)
        })

    return Response(savings_data)



@api_view(['PUT', 'PATCH'])
@permission_classes([permissions.IsAuthenticated])
def update_goal(request, goal_id):
    try:
        goal = FinancialGoal.objects.get(id=goal_id, user=request.user)
    except FinancialGoal.DoesNotExist:
        return Response({'error': 'Obiectivul nu există.'}, status=404)

    serializer = FinancialGoalSerializer(goal, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=400)


@api_view(['DELETE'])
@permission_classes([permissions.IsAuthenticated])
def delete_goal(request, goal_id):
    try:
        goal = FinancialGoal.objects.get(id=goal_id, user=request.user)
    except FinancialGoal.DoesNotExist:
        return Response({'error': 'Obiectivul nu există.'}, status=404)

    goal.delete()
    return Response({'message': 'Obiectiv șters cu succes.'}, status=204)
