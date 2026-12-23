
pipeline {
    agent any

    options {
        timeout(time: 20, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    stages {
        stage('Installation') {
            steps {
                echo 'Installation des dependances Node.js'
                bat 'node --version'
                bat 'npm --version'
                bat 'npm ci'
            }
        }

        stage('Controles') {
            parallel {
                stage('Lint') {
                    steps {
                        echo 'Verification de la qualite du code'
                        bat 'npm run lint'
                    }
                }

                stage('Tests') {
                    steps {
                        echo 'Execution des tests'
                        bat 'npm test'
                    }
                    post {
                        always {
                            junit allowEmptyResults: true,
                                  testResults: 'reports/junit.xml'

                            archiveArtifacts(
                                allowEmptyArchive: true,
                                artifacts: 'coverage/lcov-report/**'
                            )
                        }
                    }
                }
            }
        }

        stage('Docker Diagnostic') {
            steps {
                echo 'Verification de Docker depuis Jenkins'
                bat 'whoami'

                script {
                    def dockerExe = 'C:\\Users\\User\\AppData\\Local\\Programs\\DockerDesktop\\resources\\bin\\docker.exe'

                    def cliStatus = bat(
                        returnStatus: true,
                        script: "\"${dockerExe}\" --version"
                    )

                    if (cliStatus != 0) {
                        error('Docker CLI inaccessible')
                    }

                    def engineStatus = bat(
                        returnStatus: true,
                        script: "\"${dockerExe}\" -H npipe:////./pipe/dockerDesktopLinuxEngine version"
                    )

                    if (engineStatus != 0) {
                        error('Docker Engine inaccessible depuis Jenkins')
                    }

                    echo 'Docker CLI et Engine accessibles'
                }
            }
        }

        stage('Verification') {
            when {
                branch 'main'
            }
            steps {
                bat 'node --check src/app.js'
                bat 'node --check src/regles.js'
                bat 'node --check src/server.js'
            }
        }

        stage('Docker Build') {
            when {
                branch 'main'
            }
            steps {
                script {
                    def dockerExe = 'C:\\Users\\User\\AppData\\Local\\Programs\\DockerDesktop\\resources\\bin\\docker.exe'

                    env.DOCKER_IMAGE = "bibliofac:${env.BUILD_NUMBER}"
                    env.DOCKER_CONTAINER = "bibliofac-test-${env.BUILD_NUMBER}"

                    echo "Construction de l'image ${env.DOCKER_IMAGE}"

                    bat "\"${dockerExe}\" -H npipe:////./pipe/dockerDesktopLinuxEngine build -t ${env.DOCKER_IMAGE} ."
                }
            }
        }

        stage('Docker Container Test') {
            when {
                branch 'main'
            }
            steps {
                script {
                    def dockerExe = 'C:\\Users\\User\\AppData\\Local\\Programs\\DockerDesktop\\resources\\bin\\docker.exe'

                    echo 'Demarrage du conteneur de validation'

                    bat "\"${dockerExe}\" -H npipe:////./pipe/dockerDesktopLinuxEngine run -d --name ${env.DOCKER_CONTAINER} -p 3000:3000 ${env.DOCKER_IMAGE}"

                    def httpStatus = 1

                    for (int attempt = 1; attempt <= 15; attempt++) {
                        httpStatus = bat(
                            returnStatus: true,
                            script: '@curl.exe --fail --silent --show-error http://127.0.0.1:3000/health'
                        )

                        if (httpStatus == 0) {
                            break
                        }

                        echo "API pas encore disponible - tentative ${attempt}/15"
                        sleep time: 2, unit: 'SECONDS'
                    }

                    if (httpStatus != 0) {
                        error('Echec du Health Check HTTP')
                    }

                    def response = bat(
                        returnStdout: true,
                        script: '@curl.exe --fail --silent http://127.0.0.1:3000/health'
                    ).trim()

                    echo "Reponse API : ${response}"

                    if (!response.contains('"status":"ok"')) {
                        error('Reponse API invalide')
                    }

                    def healthStatus = ''

                    for (int attempt = 1; attempt <= 20; attempt++) {
                        healthStatus = bat(
                            returnStdout: true,
                            script: "@\"${dockerExe}\" -H npipe:////./pipe/dockerDesktopLinuxEngine inspect --format={{.State.Health.Status}} ${env.DOCKER_CONTAINER}"
                        ).trim()

                        echo "Docker Health Status : ${healthStatus}"

                        if (healthStatus == 'healthy') {
                            break
                        }

                        if (healthStatus == 'unhealthy') {
                            error('Docker Health Check signale unhealthy')
                        }

                        sleep time: 2, unit: 'SECONDS'
                    }

                    if (healthStatus != 'healthy') {
                        error("Conteneur non healthy : ${healthStatus}")
                    }

                    echo 'Validation Docker et API reussie'
                }
            }

            post {
                always {
                    script {
                        def dockerExe = 'C:\\Users\\User\\AppData\\Local\\Programs\\DockerDesktop\\resources\\bin\\docker.exe'

                        echo 'Nettoyage du conteneur de test'

                        bat(
                            returnStatus: true,
                            script: "@\"${dockerExe}\" -H npipe:////./pipe/dockerDesktopLinuxEngine stop ${env.DOCKER_CONTAINER}"
                        )

                        bat(
                            returnStatus: true,
                            script: "@\"${dockerExe}\" -H npipe:////./pipe/dockerDesktopLinuxEngine rm -f ${env.DOCKER_CONTAINER}"
                        )
                    }
                }
            }
        }
    }

    post {
        success {
            echo "Build reussi - branche : ${env.BRANCH_NAME}, build : ${env.BUILD_NUMBER}"
        }
        failure {
            echo "Build echoue - branche : ${env.BRANCH_NAME}, build : ${env.BUILD_NUMBER}"
        }
        always {
            echo "Fin du pipeline - ${env.BRANCH_NAME} #${env.BUILD_NUMBER}"
        }
    }
}
