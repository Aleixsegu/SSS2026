# Static web server built from the official nginx Alpine image.
FROM nginx:alpine

# Copy the site into nginx's default document root.
COPY html/ /usr/share/nginx/html/

# Document the port nginx listens on.
EXPOSE 80

# Keep nginx running in the foreground as PID 1.
CMD ["nginx", "-g", "daemon off;"]
