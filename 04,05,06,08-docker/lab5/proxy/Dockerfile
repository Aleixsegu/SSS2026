# Nginx reverse proxy for the banking stack.
FROM nginx:alpine

# Replace the default virtual host with the banking routing rules.
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

# Keep nginx running in the foreground as PID 1.
CMD ["nginx", "-g", "daemon off;"]
