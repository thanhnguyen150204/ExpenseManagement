# Build stage
FROM maven:3.9.6-eclipse-temurin-17 AS builder
WORKDIR /app
# Copy pom and run go-offline for faster dependency resolution
COPY pom.xml .
RUN mvn dependency:go-offline

# Copy source code and build jar
COPY src ./src
RUN mvn clean package -DskipTests

# Run stage
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
# Extract jar from build stage
COPY --from=builder /app/target/*.jar app.jar

# Application port (must match application.yml / docker-compose.yml)
EXPOSE 5000

# Run Spring Boot application
ENTRYPOINT ["java", "-jar", "app.jar"]
