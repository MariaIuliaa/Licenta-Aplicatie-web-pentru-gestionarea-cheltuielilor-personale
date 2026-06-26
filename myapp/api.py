from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import json
#NEFOLOSIT

@csrf_exempt
def api_login(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        response_data = {'message': 'Logged in successfully'}
        return JsonResponse(response_data)

@csrf_exempt
def api_register(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        response_data = {'message': 'Registered successfully'}
        return JsonResponse(response_data)
