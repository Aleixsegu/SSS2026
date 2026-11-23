# Jenkins LTS controller for Lab 6.
# The Docker CLI comes from the official Docker CLI image; the Docker daemon
# itself runs on the host and is mounted into this container.
FROM docker:27-cli AS dockercli

FROM jenkins/jenkins:lts-jdk17

USER root

# Only the client is needed inside the controller.
COPY --from=dockercli /usr/local/bin/docker /usr/local/bin/docker

# Pre-install the plugins used by the configuration-as-code setup.
COPY plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli --plugin-file /usr/share/jenkins/ref/plugins.txt

# Seed a fresh jenkins_home volume with the JCasC configuration.
COPY casc.yaml /usr/share/jenkins/ref/casc.yaml
ENV CASC_JENKINS_CONFIG=/var/jenkins_home/casc.yaml

# Root is required to access the mounted Docker socket in this lab.
USER root
